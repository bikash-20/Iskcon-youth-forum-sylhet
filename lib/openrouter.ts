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
const MODEL_TIMEOUT_MS = 10_000;
const TOTAL_CASCADE_BUDGET_MS = 26_000;
const MAX_ERROR_DETAIL_CHARS = 180;

const TextPartSchema = z.object({
  type: z.string().optional(),
  text: z.string().optional(),
});

const OpenRouterResponseSchema = z.object({
  model: z.string().optional(),
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z
            .union([z.string(), z.array(TextPartSchema), z.null()])
            .optional(),
        }),
      }),
    )
    .min(1),
  usage: z
    .object({
      prompt_tokens: z.number().optional(),
      completion_tokens: z.number().optional(),
    })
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

export type GopalCascadeResult =
  | {
      ok: true;
      reply: string;
      model: string;
      attempts: CascadeAttempt[];
      latencyMs: number;
      usage?: { promptTokens?: number; completionTokens?: number };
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
  perModelTimeoutMs?: number;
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

function extractCleanText(
  content: string | Array<{ type?: string; text?: string }> | null | undefined,
): string {
  if (!content) return "";
  const raw =
    typeof content === "string"
      ? content
      : content
          .map((part) => (typeof part.text === "string" ? part.text : ""))
          .join("");

  // Strip reasoning tags emitted by some open-weight models before showing to devotees.
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

async function readUpstreamErrorDetail(response: Response): Promise<string | undefined> {
  const json: unknown = await response.json().catch(() => null);
  const parsed = OpenRouterErrorSchema.safeParse(json);
  const msg = parsed.success ? parsed.data.error?.message : undefined;
  return msg ? sanitizeErrorDetail(msg) : undefined;
}

/**
 * Keeps the last 5 messages for model memory and drops any leading assistant
 * turn so strict chat-template providers (e.g. Gemma/Nemotron) always receive
 * a user message first after the system prompt.
 */
function buildModelContextMessages(
  messages: readonly AskGopalMessage[],
): AskGopalMessage[] {
  const recent = messages.slice(-GOPAL_MEMORY_LIMIT);
  const firstUserIdx = recent.findIndex((m) => m.role === "user");
  return firstUserIdx > 0 ? recent.slice(firstUserIdx) : recent;
}

async function callSingleModel(params: {
  model: GopalModelId;
  apiKey: string;
  messages: AskGopalMessage[];
  siteUrl: string;
  siteName: string;
  timeoutMs: number;
  fetchFn: typeof fetch;
}): Promise<
  | {
      ok: true;
      reply: string;
      resolvedModel: string;
      usage?: { promptTokens?: number; completionTokens?: number };
    }
  | {
      ok: false;
      fatalAuth: boolean;
      status: CascadeAttempt["status"];
      detail?: string;
    }
> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const response = await params.fetchFn(OPENROUTER_API_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${toAsciiHeader(params.apiKey, "")}`,
        "Content-Type": "application/json",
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
        max_tokens: MAX_COMPLETION_TOKENS,
        temperature: MODEL_TEMPERATURE,
        messages: [
          { role: "system", content: GOPAL_SYSTEM_PROMPT },
          ...buildModelContextMessages(params.messages),
        ],
      }),
    });

    if (response.status === 401 || response.status === 403) {
      const detail = await readUpstreamErrorDetail(response);
      return { ok: false, fatalAuth: true, status: response.status, detail };
    }

    if (!response.ok) {
      const detail = await readUpstreamErrorDetail(response);
      return { ok: false, fatalAuth: false, status: response.status, detail };
    }

    const rawJson: unknown = await response.json().catch(() => null);
    const parsed = OpenRouterResponseSchema.safeParse(rawJson);
    if (!parsed.success) {
      return {
        ok: false,
        fatalAuth: false,
        status: "parse_error",
        detail: "Unexpected OpenRouter response shape",
      };
    }

    const reply = extractCleanText(parsed.data.choices[0]?.message.content);
    if (!reply) {
      return {
        ok: false,
        fatalAuth: false,
        status: "parse_error",
        detail: "Empty completion content",
      };
    }

    return {
      ok: true,
      reply,
      resolvedModel: parsed.data.model ?? params.model,
      usage: parsed.data.usage
        ? {
            promptTokens: parsed.data.usage.prompt_tokens,
            completionTokens: parsed.data.usage.completion_tokens,
          }
        : undefined,
    };
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    const detail =
      err instanceof Error ? sanitizeErrorDetail(err.message) : undefined;
    return {
      ok: false,
      fatalAuth: false,
      status: isAbort ? "timeout" : "network_error",
      detail,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Executes the free OpenRouter model cascade in order.
 * Escalates on rate limits (429), provider outages (5xx/404), timeouts, or malformed output,
 * while failing fast on authentication errors (401/403).
 */
export async function callGopalCascade(
  options: CascadeOptions,
): Promise<GopalCascadeResult> {
  const models = options.models ?? GOPAL_MODEL_CASCADE;
  const fetchFn = options.fetchFn ?? fetch;
  const perModelTimeoutMs = options.perModelTimeoutMs ?? MODEL_TIMEOUT_MS;
  const totalBudgetMs = options.totalBudgetMs ?? TOTAL_CASCADE_BUDGET_MS;

  const startedAt = Date.now();
  const attempts: CascadeAttempt[] = [];

  for (const model of models) {
    const elapsed = Date.now() - startedAt;
    const remainingBudget = totalBudgetMs - elapsed;
    if (remainingBudget <= 500) break;

    const attemptStart = Date.now();
    const result = await callSingleModel({
      model,
      apiKey: options.apiKey,
      messages: options.messages,
      siteUrl: options.siteUrl,
      siteName: options.siteName,
      timeoutMs: Math.min(perModelTimeoutMs, remainingBudget),
      fetchFn,
    });
    const attemptLatency = Date.now() - attemptStart;

    if (result.ok) {
      attempts.push({ model, status: 200, latencyMs: attemptLatency });
      const totalLatency = Date.now() - startedAt;

      // Structured observability log without PII or credentials.
      // eslint-disable-next-line no-console
      console.info(
        JSON.stringify({
          event: "ask_gopal.success",
          requestId: options.requestId,
          promptVersion: GOPAL_PROMPT_VERSION,
          model: result.resolvedModel,
          attemptCount: attempts.length,
          latencyMs: totalLatency,
          promptTokens: result.usage?.promptTokens,
          completionTokens: result.usage?.completionTokens,
        }),
      );

      return {
        ok: true,
        reply: result.reply,
        model: result.resolvedModel,
        attempts,
        latencyMs: totalLatency,
        usage: result.usage,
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
