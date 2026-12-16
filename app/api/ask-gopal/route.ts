import crypto from "node:crypto";

import { env } from "@/lib/env";
import { fail, methodNotAllowed, rateLimited } from "@/lib/http";
import { openGopalStreamCascade } from "@/lib/openrouter";
import { getClientIp, rateLimit } from "@/lib/rateLimit";
import { AskGopalSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// 20 questions per 10 minutes per IP — protects free OpenRouter quotas from abuse.
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_SEC = 10 * 60;

function encodeSseEvent(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();

  const ip = getClientIp(req.headers);
  const rl = await rateLimit(
    `ask-gopal:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_SEC,
  );
  if (!rl.ok) {
    return rateLimited(rl.retryAfter);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid JSON payload.", "invalid_json");
  }

  const parsed = AskGopalSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return fail(
      400,
      firstIssue?.message ?? "Please check your message and try again.",
      "validation_error",
    );
  }

  const apiKey = env.OPENROUTER_API_KEY.trim();
  if (!apiKey || apiKey.startsWith("placeholder_")) {
    // eslint-disable-next-line no-console
    console.warn(
      JSON.stringify({
        event: "ask_gopal.unconfigured",
        requestId,
      }),
    );
    return fail(
      503,
      "Hare Krishna! Ask Gopal is currently being prepared for seva. Please check back shortly or contact the temple at +880 1714-101688.",
      "assistant_unconfigured",
    );
  }

  const streamResult = await openGopalStreamCascade({
    apiKey,
    messages: parsed.data.messages,
    siteUrl: env.PUBLIC_SITE_URL,
    siteName: env.PUBLIC_SITE_NAME,
    requestId,
  });

  if (!streamResult.ok) {
    const message =
      streamResult.code === "auth_error"
        ? "Hare Krishna! Ask Gopal is temporarily unavailable while temple configuration is being updated. Please try again shortly."
        : "Hare Krishna! All AI seva channels are momentarily busy. Please try again in a few moments, or reach us on the Contact page.";

    return fail(503, message, streamResult.code);
  }

  const { firstToken, streamTokens, model } = streamResult;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(encodeSseEvent({ type: "delta", text: firstToken }));

        for await (const token of streamTokens) {
          controller.enqueue(encodeSseEvent({ type: "delta", text: token }));
        }

        controller.enqueue(
          encodeSseEvent({ type: "done", model, requestId }),
        );
      } catch (err: unknown) {
        // eslint-disable-next-line no-console
        console.warn(
          JSON.stringify({
            event: "ask_gopal.stream_interrupted",
            requestId,
            model,
            detail: err instanceof Error ? err.message.slice(0, 140) : "unknown",
          }),
        );
        controller.enqueue(
          encodeSseEvent({
            type: "error",
            message: "Stream interrupted. Please try again.",
          }),
        );
      } finally {
        controller.close();
      }
    },
    async cancel() {
      await streamTokens.return();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Request-Id": requestId,
    },
  });
}

export function GET() {
  return methodNotAllowed(["POST"]);
}
