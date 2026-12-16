import crypto from "node:crypto";

import { env } from "@/lib/env";
import { fail, methodNotAllowed, ok, rateLimited } from "@/lib/http";
import { callGopalCascade } from "@/lib/openrouter";
import { getClientIp, rateLimit } from "@/lib/rateLimit";
import { AskGopalSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// 20 questions per 10 minutes per IP — protects free OpenRouter quotas from abuse.
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_SEC = 10 * 60;

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  const headers = { "X-Request-Id": requestId };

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

  const result = await callGopalCascade({
    apiKey,
    messages: parsed.data.messages,
    siteUrl: env.PUBLIC_SITE_URL,
    siteName: env.PUBLIC_SITE_NAME,
    requestId,
  });

  if (!result.ok) {
    const message =
      result.code === "auth_error"
        ? "Hare Krishna! Ask Gopal is temporarily unavailable while temple configuration is being updated. Please try again shortly."
        : "Hare Krishna! All AI seva channels are momentarily busy. Please try again in a few moments, or reach us on the Contact page.";

    return fail(503, message, result.code);
  }

  return ok(
    {
      reply: result.reply,
      model: result.model,
      requestId,
    },
    { headers },
  );
}

export function GET() {
  return methodNotAllowed(["POST"]);
}
