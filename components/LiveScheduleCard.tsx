"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DAILY_PROGRAMME,
  type DailySlot,
} from "@/lib/content";
import {
  diffMinutes,
  format12Hour,
  nowBD,
  todayAtBD,
} from "@/lib/bdTime";
import AnimatedClock from "./AnimatedClock";
import AnimatedCountdown from "./AnimatedCountdown";

function classify(now: Date, slots: DailySlot[]): {
  current: DailySlot | null;
  next: DailySlot | null;
  upcoming: DailySlot[];
} {
  // Walk today's slots in order; the last one whose time <= now is "current"
  // unless it's a "closes" entry we already passed (Temple Closes twice).
  let current: DailySlot | null = null;
  let next: DailySlot | null = null;
  const upcoming: DailySlot[] = [];
  for (const s of slots) {
    const t = todayAtBD(s.time);
    if (t.getTime() <= now.getTime()) current = s;
    else upcoming.push(s);
  }
  next = upcoming[0] ?? slots[0];
  return { current, next, upcoming };
}

export default function LiveScheduleCard() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const syncClock = () => setNow(nowBD());
    syncClock();
    const id = window.setInterval(syncClock, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const { current, next, upcoming } = useMemo(
    () =>
      now
        ? classify(now, DAILY_PROGRAMME)
        : { current: null, next: null, upcoming: DAILY_PROGRAMME },
    [now]
  );

  // Next's countdown uses today's BD time; if next slot is tomorrow, wrap +24h.
  const countdownMinutes = (slot: DailySlot) => {
    if (!now) return 0;
    const t = todayAtBD(slot.time);
    const diff = diffMinutes(now, t);
    return diff < 0 ? diff + 24 * 60 : diff;
  };

  const headerNote = current
    ? current.kind === "closes"
      ? "Temple currently closed"
      : current.kind === "opens"
        ? "Temple just reopened"
        : "Quiet until the next programme."
    : "Quiet until the next programme.";

  return (
    <section className="paper mt-16 sm:mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-sans text-xs uppercase tracking-[0.22em] text-maroon-700/80">
              Live schedule
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl text-ink-900 tracking-tightish display-tight">
              <span className="text-maroon-700">Bangladesh</span> ·{" "}
              {now ? (
                <AnimatedClock date={now} className="font-serif text-3xl sm:text-4xl" />
              ) : (
                <span className="font-serif text-3xl sm:text-4xl tabular-nums">
                  BST (UTC+6)
                </span>
              )}
            </h2>
            <p className="mt-2 text-base text-ink-800/80">
              {current
                ? `Right now: ${current.name}. ${headerNote}`
                : headerNote}
            </p>

            <ol className="mt-8 divide-y divide-maroon-700/10 rounded-2xl border border-maroon-700/15 bg-cream-50 shadow-soft">
              {DAILY_PROGRAMME.map((s) => {
                const isCurrent = current?.name === s.name && current?.time === s.time;
                const isNext = next?.name === s.name && next?.time === s.time;
                const dotColor =
                  s.kind === "closes"
                    ? "bg-ink-800/40"
                    : s.kind === "opens"
                      ? "bg-saffron-500"
                      : "bg-maroon-700";
                return (
                  <li
                    key={`${s.time}-${s.name}`}
                    className={`flex items-baseline gap-4 px-5 py-4 sm:px-7 sm:py-5 ${
                      isCurrent
                        ? "bg-saffron-100/60"
                        : isNext
                          ? "bg-saffron-50"
                          : ""
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
                    />
                    <p className="w-20 shrink-0 font-sans text-sm font-semibold tabular-nums text-ink-900">
                      {format12Hour(s.time)}
                    </p>
                    <div className="flex-1">
                      <p className="font-serif text-lg text-ink-900">{s.name}</p>
                      {isNext && now && (
                        <p className="text-xs text-maroon-700">
                          <AnimatedCountdown minutes={countdownMinutes(s)} />
                        </p>
                      )}
                    </div>
                    {isCurrent && (
                      <span className="rounded-full bg-maroon-700 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-cream-50">
                        Now
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-maroon-700/15 bg-cream-50 p-6 shadow-soft sm:p-7">
              <p className="font-sans text-xs uppercase tracking-[0.22em] text-maroon-700/80">
                Coming up
              </p>
              <ul className="mt-4 space-y-3">
                {upcoming.slice(0, 5).map((s) => (
                  <li
                    key={`u-${s.time}-${s.name}`}
                    className="flex items-baseline justify-between gap-4 border-b border-maroon-700/10 pb-3 last:border-none last:pb-0"
                  >
                    <div>
                      <p className="font-serif text-lg text-ink-900">{s.name}</p>
                      <p className="text-xs text-ink-800/70">{format12Hour(s.time)}</p>
                    </div>
                    {now && (
                      <p className="text-sm font-medium text-maroon-700">
                        <AnimatedCountdown minutes={countdownMinutes(s)} />
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-ink-800/60">
                Schedule ticks every minute. Times follow Bangladesh Standard
                Time (UTC+6).
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
