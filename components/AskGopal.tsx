"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { GOPAL_OPENING_GREETING } from "@/lib/gopalPrompt";
import {
  clearGopalHistory,
  readGopalHistory,
  trimGopalHistory,
  writeGopalHistory,
  type StoredGopalMessage,
} from "@/lib/gopalStorage";
import { prefersReducedMotion } from "@/lib/gsap";

type SseEvent =
  | { type: "delta"; text: string }
  | { type: "done"; model?: string; requestId?: string }
  | { type: "error"; message?: string };

type ApiFailure = {
  ok: false;
  error?: { message?: string; code?: string };
};

const MAX_INPUT_CHARS = 1000;
const CLIENT_CONNECT_TIMEOUT_MS = 29_000;
const STREAM_IDLE_TIMEOUT_MS = 18_000;
const TOKEN_REVEAL_INTERVAL_MS = 22;

const QUICK_PROMPTS = [
  "What are today's darshan & arati timings?",
  "Tell me about the Be SMART course",
  "How do I reach Jugaltila Mandir?",
  "How can I volunteer for seva?",
] as const;

const INITIAL_MESSAGE: StoredGopalMessage = {
  id: "gopal-greeting",
  role: "assistant",
  content: GOPAL_OPENING_GREETING,
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function splitIntoDisplayTokens(chunk: string): string[] {
  return chunk.match(/\S+\s*|\s+/g) ?? [chunk];
}

export default function AskGopal() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<StoredGopalMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [failedHistory, setFailedHistory] = useState<
    StoredGopalMessage[] | null
  >(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const rafRef = useRef<number | null>(null);
  const tokenQueueRef = useRef<string[]>([]);
  const streamFinishedRef = useRef(false);
  const assembledRef = useRef("");
  const activeRunIdRef = useRef(0);

  const stopRevealLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    tokenQueueRef.current = [];
    streamFinishedRef.current = false;
    assembledRef.current = "";
  }, []);

  // Hydrate the last 5 saved messages from localStorage on mount (SSR-safe).
  useEffect(() => {
    const saved = readGopalHistory();
    if (saved.length > 0) {
      setHistory(saved);
    }
    setHydrated(true);
  }, []);

  // Persist the last 5 messages to localStorage whenever conversation history changes.
  useEffect(() => {
    if (!hydrated) return;
    if (history.length === 0) {
      clearGopalHistory();
      return;
    }
    writeGopalHistory(history);
  }, [history, hydrated]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [history, streamingText, loading, errorText, open]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopRevealLoop();
    };
  }, [stopRevealLoop]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const commitCompletedReply = (runId: number) => {
    if (runId !== activeRunIdRef.current) return;
    const finalText = assembledRef.current.trim();
    stopRevealLoop();
    setStreamingText("");
    setLoading(false);
    if (finalText) {
      setHistory((prev) =>
        trimGopalHistory([
          ...prev,
          { id: makeId("gopal"), role: "assistant", content: finalText },
        ]),
      );
    }
  };

  const ensureRevealLoop = (runId: number) => {
    if (rafRef.current !== null) return;
    let lastRevealAt = 0;

    const tick = (now: number) => {
      if (runId !== activeRunIdRef.current) {
        rafRef.current = null;
        return;
      }

      if (tokenQueueRef.current.length > 0) {
        if (lastRevealAt === 0 || now - lastRevealAt >= TOKEN_REVEAL_INTERVAL_MS) {
          const nextToken = tokenQueueRef.current.shift() ?? "";
          assembledRef.current += nextToken;
          setStreamingText(assembledRef.current);
          lastRevealAt = now;
        }
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      rafRef.current = null;
      if (streamFinishedRef.current) {
        commitCompletedReply(runId);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const enqueueDelta = (text: string, runId: number) => {
    if (!text || runId !== activeRunIdRef.current) return;

    if (prefersReducedMotion()) {
      assembledRef.current += text;
      setStreamingText(assembledRef.current);
      return;
    }

    const tokens = splitIntoDisplayTokens(text);
    tokenQueueRef.current.push(...tokens);
    ensureRevealLoop(runId);
  };

  const sendHistory = async (nextHistory: StoredGopalMessage[]) => {
    abortRef.current?.abort();
    stopRevealLoop();

    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    const controller = new AbortController();
    abortRef.current = controller;
    let timeoutId = window.setTimeout(
      () => controller.abort(),
      CLIENT_CONNECT_TIMEOUT_MS,
    );
    const refreshIdleTimeout = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(
        () => controller.abort(),
        STREAM_IDLE_TIMEOUT_MS,
      );
    };

    setLoading(true);
    setStreamingText("");
    setErrorText(null);
    setFailedHistory(null);

    const apiPayload = trimGopalHistory(nextHistory).map(
      ({ role, content }) => ({ role, content }),
    );

    try {
      const res = await fetch("/api/ask-gopal", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({ messages: apiPayload }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!res.ok || !contentType.includes("text/event-stream") || !res.body) {
        const json = (await res.json().catch(() => null)) as ApiFailure | null;
        const message =
          json && json.ok === false && json.error?.message
            ? json.error.message
            : "Could not reach Gopal right now. Please try again shortly.";
        setErrorText(message);
        setFailedHistory(nextHistory);
        setLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let lineBuffer = "";
      let streamError: string | null = null;
      refreshIdleTimeout();

      const processLine = (rawLine: string) => {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) return;

        const payload = line.slice(5).trim();
        if (!payload) return;

        let event: SseEvent;
        try {
          event = JSON.parse(payload) as SseEvent;
        } catch {
          return;
        }

        if (event.type === "delta" && typeof event.text === "string") {
          enqueueDelta(event.text, runId);
        } else if (event.type === "error") {
          streamError =
            event.message ?? "Stream interrupted. Please try again.";
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (runId !== activeRunIdRef.current) {
          await reader.cancel().catch(() => undefined);
          return;
        }

        refreshIdleTimeout();
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split(/\r?\n/);
        lineBuffer = lines.pop() ?? "";

        for (const rawLine of lines) {
          processLine(rawLine);
        }
      }

      lineBuffer += decoder.decode();
      if (lineBuffer.trim()) {
        processLine(lineBuffer);
      }

      if (runId !== activeRunIdRef.current) return;

      const hasAnyReply =
        assembledRef.current.trim().length > 0 ||
        tokenQueueRef.current.some((token) => token.trim().length > 0);

      if (!hasAnyReply) {
        stopRevealLoop();
        setStreamingText("");
        setErrorText(
          streamError ??
            "Could not reach Gopal right now. Please try again shortly.",
        );
        setFailedHistory(nextHistory);
        setLoading(false);
        return;
      }

      streamFinishedRef.current = true;
      if (tokenQueueRef.current.length === 0 && rafRef.current === null) {
        commitCompletedReply(runId);
      }
    } catch (err: unknown) {
      if (runId !== activeRunIdRef.current) return;
      stopRevealLoop();
      setStreamingText("");
      if (err instanceof Error && err.name === "AbortError") {
        setErrorText("The request timed out. Please try again.");
      } else {
        setErrorText("Network error. Please check your connection and retry.");
      }
      setFailedHistory(nextHistory);
      setLoading(false);
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const submitPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: StoredGopalMessage = {
      id: makeId("user"),
      role: "user",
      content: trimmed.slice(0, MAX_INPUT_CHARS),
    };
    const nextHistory = trimGopalHistory([...history, userMsg]);
    setHistory(nextHistory);
    setDraft("");
    void sendHistory(nextHistory);
  };

  const resetChat = () => {
    activeRunIdRef.current += 1;
    abortRef.current?.abort();
    stopRevealLoop();
    clearGopalHistory();
    setHistory([]);
    setStreamingText("");
    setDraft("");
    setLoading(false);
    setErrorText(null);
    setFailedHistory(null);
    inputRef.current?.focus();
  };

  const visibleMessages = [INITIAL_MESSAGE, ...history];
  const showQuickPrompts = history.length === 0 && !loading;
  const showTypingDots = loading && streamingText.length === 0;
  const showLiveBubble = loading && streamingText.length > 0;

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Ask Gopal — IYF Sylhet Seva Assistant"
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[min(600px,76svh)] flex-col overflow-hidden rounded-3xl border border-maroon-700/20 bg-cream-50 shadow-[0_28px_72px_-20px_rgba(71,2,8,0.45)] sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[400px]"
        >
          {/* Velvet Crimson Header */}
          <header className="bg-crimson-velvet flex items-center justify-between gap-3 px-5 py-4 text-cream-100">
            <div className="flex items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-cream-100/35 bg-maroon-900">
                <Image
                  src="/media/krishna2.jpg"
                  alt=""
                  fill
                  sizes="40px"
                  style={{
                    objectPosition: "64% 26%",
                    transformOrigin: "64% 28%",
                    transform: "scale(1.3)",
                  }}
                  className="object-cover"
                />
              </span>
              <div className="leading-tight">
                <h2 className="font-display-soft text-xl text-cream-100">
                  Ask Gopal
                </h2>
                <p className="mt-0.5 text-[11px] text-cream-200/85">
                  Seva for Prabhujis &amp; Matajis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetChat}
                aria-label="Start new conversation"
                title="New chat"
                className="focus-saffron grid h-9 w-9 place-items-center rounded-full border border-cream-100/25 text-cream-100/90 transition-colors hover:bg-cream-100/15 hover:text-cream-100"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    d="M4 12a8 8 0 1 1 2.3 5.6M4 16v-4h4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Ask Gopal"
                className="focus-saffron grid h-9 w-9 place-items-center rounded-full border border-cream-100/25 text-cream-100/90 transition-colors hover:bg-cream-100/15 hover:text-cream-100"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </header>

          {/* Message Transcript — data-lenis-prevent isolates scroll from background page */}
          <div
            ref={listRef}
            data-lenis-prevent
            className="flex-1 space-y-4 overflow-y-auto bg-cream-50 px-4 py-5 sm:px-5"
          >
            {visibleMessages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <span className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-maroon-700/70">
                    {isUser ? "You" : "Gopal"}
                  </span>
                  <div
                    className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? "bg-crimson-velvet rounded-br-sm text-cream-100"
                        : "rounded-bl-sm border border-maroon-700/15 bg-cream-100 text-ink-900"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {showQuickPrompts && (
              <div className="pt-1">
                <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-700/70">
                  Suggested questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitPrompt(prompt)}
                      className="focus-saffron rounded-full border border-maroon-700/20 bg-cream-100 px-3.5 py-2 text-left text-xs font-medium text-maroon-800 transition-colors hover:border-maroon-700 hover:bg-maroon-700 hover:text-cream-100"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showTypingDots && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2"
              >
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-maroon-700/15 bg-cream-100 px-4 py-3 text-xs text-maroon-800">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-maroon-700 [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-maroon-700 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-maroon-700 [animation-delay:300ms]" />
                  <span className="sr-only">Gopal is composing a reply</span>
                </div>
              </div>
            )}

            {showLiveBubble && (
              <div
                aria-live="polite"
                className="flex flex-col items-start"
              >
                <span className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-maroon-700/70">
                  Gopal
                </span>
                <div className="max-w-[86%] whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-maroon-700/15 bg-cream-100 px-4 py-3 text-sm leading-relaxed text-ink-900">
                  {streamingText}
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-maroon-700 align-middle"
                  />
                </div>
              </div>
            )}

            {errorText && (
              <div
                role="alert"
                className="rounded-2xl border border-maroon-600/30 bg-maroon-50 px-4 py-3 text-xs leading-relaxed text-maroon-900"
              >
                <p>{errorText}</p>
                {failedHistory && (
                  <button
                    type="button"
                    onClick={() => void sendHistory(failedHistory)}
                    className="focus-saffron mt-2 font-semibold text-maroon-700 underline underline-offset-4 hover:text-maroon-900"
                  >
                    Try again
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Message Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPrompt(draft);
            }}
            className="border-t border-maroon-700/15 bg-cream-100/80 p-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="ask-gopal-input" className="sr-only">
                Ask Gopal a question
              </label>
              <input
                id="ask-gopal-input"
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={MAX_INPUT_CHARS}
                disabled={loading}
                placeholder="Ask Gopal about darshan, courses, seva..."
                className="focus-saffron min-h-[44px] flex-1 rounded-full border border-maroon-700/20 bg-cream-50 px-4 text-sm text-ink-900 outline-none placeholder:text-ink-700/50 focus:border-maroon-700/60 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || draft.trim().length === 0}
                aria-label="Send message to Gopal"
                className="focus-saffron grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon-700 text-cream-100 transition-colors hover:bg-maroon-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? "Close Ask Gopal assistant" : "Open Ask Gopal assistant"}
        className="bg-crimson-velvet focus-saffron fixed right-4 bottom-4 z-50 inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-cream-100/25 py-1.5 pl-2 pr-4 text-cream-100 shadow-[0_18px_40px_-14px_rgba(127,5,16,0.65)] transition-transform duration-200 hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
      >
        <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-cream-100/40 bg-maroon-900">
          <Image
            src="/media/krishna2.jpg"
            alt=""
            fill
            sizes="32px"
            style={{
              objectPosition: "64% 26%",
              transformOrigin: "64% 28%",
              transform: "scale(1.3)",
            }}
            className="object-cover"
          />
        </span>
        <span className="font-display-soft text-base text-cream-100">
          Ask Gopal
        </span>
      </button>
    </>
  );
}
