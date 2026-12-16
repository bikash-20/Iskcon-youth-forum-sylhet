import { z } from "zod";

import {
  GOPAL_MODEL_CASCADE,
  GOPAL_PROMPT_VERSION,
  GOPAL_SYSTEM_PROMPT,
  type GopalModelId,
} from "@/lib/gopalPrompt";
import { GOPAL_MEMORY_LIMIT } from "@/lib/gopalStorage";
import type { AskGopalMessage } from "@/lib/schema";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_COMPLETION_TOKENS = 800;
const MODEL_TEMPERATURE = 0.6;
const FIRST_TOKEN_TIMEOUT_MS = 10_000;
const TOTAL_CASCADE_BUDGET_MS = 26_000;
const MAX_ERROR_DETAIL_CHARS = 180;
const THINK_OPEN_TAG = "<think>";
const THINK_CLOSE_TAG = "</think>";

const TextPartSchema = z.object({
  type: z.string().optional(),
  text: z.string().optional(),
});

const StreamChunkSchema = z.object({
  model: z.string().optional(),
  error: z
    .object({
      message: z.string().optional(),
    })
    .optional(),
  choices: z
    .array(
      z.object({
        delta: z
          .object({
            content: z
              .union([z.string(), z.array(TextPartSchema), z.null()])
              .optional(),
          })
          .optional(),
        message: z
          .object({
            content: z
              .union([z.string(), z.array(TextPartSchema), z.null()])
              .optional(),
          })
          .optional(),
      }),
    )
    .optional(),
});

const OpenRouterErrorSchema = z.object({
  error: z
    .object({
      message: z.string().optional(),
      code: z.union([z.string(), z.number()]).optional(),
    })
    .optional(),
});

export type CascadeAttempt = {
  model: GopalModelId;
  status: number | "timeout" | "network_error" | "parse_error";
  latencyMs: number;
  detail?: string;
};

export type GopalStreamResult =
  | {
      ok: true;
      model: string;
      firstToken: string;
      streamTokens: AsyncGenerator<string, void, void>;
      attempts: CascadeAttempt[];
      ttftMs: number;
    }
  | {
      ok: false;
      code: "auth_error" | "upstream_unavailable";
      attempts: CascadeAttempt[];
      latencyMs: number;
    };

export type CascadeOptions = {
  apiKey: string;
  messages: AskGopalMessage[];
  siteUrl: string;
  siteName: string;
  requestId: string;
  models?: readonly GopalModelId[];
  fetchFn?: typeof fetch;
  firstTokenTimeoutMs?: number;
  totalBudgetMs?: number;
};

/**
 * Strips non-ASCII characters from HTTP header values so Node's Web Fetch
 * (undici) never throws a ByteString TypeError on Unicode punctuation.
 */
function toAsciiHeader(value: string, fallback: string): string {
  const cleaned = value.replace(/[^\x20-\x7E]/g, "").trim();
  return cleaned || fallback;
}

function sanitizeErrorDetail(raw: string): string {
  return raw
    .replace(/sk-or-[a-zA-Z0-9_-]+/g, "[redacted]")
    .slice(0, MAX_ERROR_DETAIL_CHARS);
}

/**
 * Keeps the last 5 messages for model memory and drops any leading assistant
 * turn so strict chat-template providers always receive a user message first.
 */
function buildModelContextMessages(
  messages: readonly AskGopalMessage[],
): AskGopalMessage[] {
  const recent = messages.slice(-GOPAL_MEMORY_LIMIT);
  const firstUserIdx = recent.findIndex((m) => m.role === "user");
  return firstUserIdx > 0 ? recent.slice(firstUserIdx) : recent;
}

function extractDeltaText(
  content: string | Array<{ type?: string; text?: string }> | null | undefined,
): string {
  if (!content) return "";
  if (typeof content === "string") return content;
  return content
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("");
}

/**
 * Stateful streaming filter that removes `<think>...</think>` reasoning blocks
 * even when tag boundaries are split across consecutive SSE token chunks.
 */
export function createThinkStripper() {
  let inThink = false;
  let pending = "";
  let seenVisible = false;

  const holdTailLength = (text: string, tag: string): number => {
    const maxCheck = Math.min(text.length, tag.length - 1);
    for (let len = maxCheck; len >= 1; len -= 1) {
      if (tag.startsWith(text.slice(-len).toLowerCase())) {
        return len;
      }
    }
    return 0;
  };

  const push = (chunk: string): string => {
    pending += chunk;
    let output = "";

    while (pending.length > 0) {
      const lower = pending.toLowerCase();
      if (inThink) {
        const closeIdx = lower.indexOf(THINK_CLOSE_TAG);
        if (closeIdx === -1) {
          const keep = holdTailLength(pending, THINK_CLOSE_TAG);
          pending = keep > 0 ? pending.slice(-keep) : "";
          break;
        }
        pending = pending.slice(closeIdx + THINK_CLOSE_TAG.length);
        inThink = false;
        continue;
      }

      const openIdx = lower.indexOf(THINK_OPEN_TAG);
      if (openIdx === -1) {
        const keep = holdTailLength(pending, THINK_OPEN_TAG);
        const safe = keep > 0 ? pending.slice(0, -keep) : pending;
        pending = keep > 0 ? pending.slice(-keep) : "";
        output += safe;
        break;
      }

      output += pending.slice(0, openIdx);
      pending = pending.slice(openIdx + THINK_OPEN_TAG.length);
      inThink = true;
    }

    if (!seenVisible) {
      const trimmedLead = output.replace(/^\s+/, "");
      if (trimmedLead.length > 0) {
        seenVisible = true;
        return trimmedLead;
      }
      return "";
    }
    return output;
  };

  const flush = (): string => {
    if (inThink || !pending) {
      pending = "";
      return "";
    }
    const rest = pending;
    pending = "";
    if (!seenVisible) {
      const trimmed = rest.trimStart();
      if (trimmed.length > 0) seenVisible = true;
      return trimmed;
    }
    return rest;
  };

  return { push, flush };
}

async function readUpstreamErrorDetail(
  response: Response,
): Promise<string | undefined> {
  const json: unknown = await response.json().catch(() => null);
  const parsed = OpenRouterErrorSchema.safeParse(json);
  const msg = parsed.success ? parsed.data.error?.message : undefined;
  return msg ? sanitizeErrorDetail(msg) : undefined;
}

/**
 * Parses OpenRouter SSE (`data: {...}\n\n`) chunks into visible text tokens.
 * Tracks the resolved model name reported by OpenRouter in stream chunks.
 */
async function* parseOpenRouterSse(
  body: ReadableStream<Uint8Array>,
  meta: { resolvedModel: string },
): AsyncGenerator<string, void, void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const stripper = createThinkStripper();
  let lineBuffer = "";
  let completed = false;

  const parseLine = (rawLine: string): string | null => {
    const line = rawLine.trim();
    if (!line.startsWith("data:")) return null;

    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") return null;

    let json: unknown;
    try {
      json = JSON.parse(payload);
    } catch {
      return null;
    }

    const parsed = StreamChunkSchema.safeParse(json);
    if (!parsed.success) return null;

    if (parsed.data.error?.message) {
      throw new Error(parsed.data.error.message);
    }
    if (parsed.data.model) {
      meta.resolvedModel = parsed.data.model;
    }

    const choice = parsed.data.choices?.[0];
    const piece = extractDeltaText(
      choice?.delta?.content ?? choice?.message?.content,
    );
    if (!piece) return null;

    const visible = stripper.push(piece);
    return visible || null;
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        completed = true;
        break;
      }

      lineBuffer += decoder.decode(value, { stream: true });
      const lines = lineBuffer.split(/\r?\n/);
      lineBuffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const visible = parseLine(rawLine);
        if (visible) yield visible;
      }
    }

    lineBuffer += decoder.decode();
    if (lineBuffer.trim()) {
      const visible = parseLine(lineBuffer);
      if (visible) yield visible;
    }

    const tail = stripper.flush();
    if (tail) yield tail;
  } finally {
    if (!completed) {
      await reader.cancel().catch(() => undefined);
    }
    reader.releaseLock();
  }
}

async function tryStartModelStream(params: {
  model: GopalModelId;
  apiKey: string;
  messages: AskGopalMessage[];
  siteUrl: string;
  siteName: string;
  firstTokenTimeoutMs: number;
  fetchFn: typeof fetch;
}): Promise<
  | {
      ok: true;
      resolvedModel: string;
      firstToken: string;
      streamTokens: AsyncGenerator<string, void, void>;
    }
  | {
      ok: false;
      fatalAuth: boolean;
      status: CascadeAttempt["status"];
      detail?: string;
    }
> {
  const controller = new AbortController();
  let gotFirstToken = false;
  const timer = setTimeout(() => {
    if (!gotFirstToken) controller.abort();
  }, params.firstTokenTimeoutMs);

  try {
    const response = await params.fetchFn(OPENROUTER_API_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${toAsciiHeader(params.apiKey, "")}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        "HTTP-Referer": toAsciiHeader(
          params.siteUrl,
          "https://iyf-sylhet.vercel.app",
        ),
        "X-Title": toAsciiHeader(
          `${params.siteName} - Ask Gopal`,
          "IYF Sylhet - Ask Gopal",
        ),
      },
      body: JSON.stringify({
        model: params.model,
        stream: true,
        max_tokens: MAX_COMPLETION_TOKENS,
        temperature: MODEL_TEMPERATURE,
        messages: [
          { role: "system", content: GOPAL_SYSTEM_PROMPT },
          ...buildModelContextMessages(params.messages),
        ],
      }),
    });

    if (response.status === 401 || response.status === 403) {
      clearTimeout(timer);
      const detail = await readUpstreamErrorDetail(response);
      return { ok: false, fatalAuth: true, status: response.status, detail };
    }

    if (!response.ok) {
      clearTimeout(timer);
      const detail = await readUpstreamErrorDetail(response);
      return { ok: false, fatalAuth: false, status: response.status, detail };
    }

    if (!response.body) {
      clearTimeout(timer);
      return {
        ok: false,
        fatalAuth: false,
        status: "parse_error",
        detail: "Missing response stream body",
      };
    }

    const meta = { resolvedModel: String(params.model) };
    const tokenGen = parseOpenRouterSse(response.body, meta);

    // Wait for the first real visible token before committing to this model so
    // silent empty streams or mid-handshake errors can still cascade cleanly.
    const first = await tokenGen.next();
    clearTimeout(timer);

    if (first.done || !first.value) {
      await tokenGen.return();
      return {
        ok: false,
        fatalAuth: false,
        status: "parse_error",
        detail: "Empty stream completion",
      };
    }

    gotFirstToken = true;
    return {
      ok: true,
      resolvedModel: meta.resolvedModel,
      firstToken: first.value,
      streamTokens: tokenGen,
    };
  } catch (err: unknown) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === "AbortError";
    const detail =
      err instanceof Error ? sanitizeErrorDetail(err.message) : undefined;
    return {
      ok: false,
      fatalAuth: false,
      status: isAbort ? "timeout" : "network_error",
      detail,
    };
  }
}

/**
 * Opens a streaming OpenRouter completion using the free model cascade.
 * Commits to a model only after receiving its first visible token; otherwise
 * escalates cleanly to the next model in the cascade.
 */
export async function openGopalStreamCascade(
  options: CascadeOptions,
): Promise<GopalStreamResult> {
  const models = options.models ?? GOPAL_MODEL_CASCADE;
  const fetchFn = options.fetchFn ?? fetch;
  const firstTokenTimeoutMs =
    options.firstTokenTimeoutMs ?? FIRST_TOKEN_TIMEOUT_MS;
  const totalBudgetMs = options.totalBudgetMs ?? TOTAL_CASCADE_BUDGET_MS;

  const startedAt = Date.now();
  const attempts: CascadeAttempt[] = [];

  for (const model of models) {
    const elapsed = Date.now() - startedAt;
    const remainingBudget = totalBudgetMs - elapsed;
    if (remainingBudget <= 500) break;

    const attemptStart = Date.now();
    const result = await tryStartModelStream({
      model,
      apiKey: options.apiKey,
      messages: options.messages,
      siteUrl: options.siteUrl,
      siteName: options.siteName,
      firstTokenTimeoutMs: Math.min(firstTokenTimeoutMs, remainingBudget),
      fetchFn,
    });
    const attemptLatency = Date.now() - attemptStart;

    if (result.ok) {
      attempts.push({ model, status: 200, latencyMs: attemptLatency });
      const ttftMs = Date.now() - startedAt;

      // eslint-disable-next-line no-console
      console.info(
        JSON.stringify({
          event: "ask_gopal.stream_started",
          requestId: options.requestId,
          promptVersion: GOPAL_PROMPT_VERSION,
          model: result.resolvedModel,
          attemptCount: attempts.length,
          ttftMs,
        }),
      );

      return {
        ok: true,
        model: result.resolvedModel,
        firstToken: result.firstToken,
        streamTokens: result.streamTokens,
        attempts,
        ttftMs,
      };
    }

    attempts.push({
      model,
      status: result.status,
      latencyMs: attemptLatency,
      detail: result.detail,
    });

    if (result.fatalAuth) {
      const totalLatency = Date.now() - startedAt;
      // eslint-disable-next-line no-console
      console.error(
        JSON.stringify({
          event: "ask_gopal.auth_error",
          requestId: options.requestId,
          model,
          status: result.status,
          detail: result.detail,
          latencyMs: totalLatency,
        }),
      );
      return {
        ok: false,
        code: "auth_error",
        attempts,
        latencyMs: totalLatency,
      };
    }
  }

  const totalLatency = Date.now() - startedAt;
  // eslint-disable-next-line no-console
  console.warn(
    JSON.stringify({
      event: "ask_gopal.cascade_exhausted",
      requestId: options.requestId,
      promptVersion: GOPAL_PROMPT_VERSION,
      attempts,
      latencyMs: totalLatency,
    }),
  );

  return {
    ok: false,
    code: "upstream_unavailable",
    attempts,
    latencyMs: totalLatency,
  };
}
