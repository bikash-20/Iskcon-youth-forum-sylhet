"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { DAILY_PROGRAMME, type DailySlot } from "@/lib/content";
import {
  diffMinutes,
  format12Hour,
  formatBDClock,
  formatFuture,
  nowBD,
  todayAtBD,
} from "@/lib/bdTime";

const MINUTE_MS = 60_000;

const KEY_ARATIS = [
  { name: "Mangala Arati", time: "4:30 AM" },
  { name: "Darshan Arati", time: "7:00 AM" },
  { name: "Raj Bhoga Arati", time: "11:45 AM" },
  { name: "Sandhyā Arati", time: "6:30 PM" },
  { name: "Shayan Arati", time: "8:15 PM" },
] as const;

type LiveTempleStatus = {
  clock: string;
  isOpen: boolean;
  currentName: string;
  nextName: string;
  nextTimeLabel: string;
  untilNext: string;
};

function computeTempleStatus(now: Date): LiveTempleStatus {
  let current: DailySlot | null = null;
  let next: DailySlot | null = null;

  for (const slot of DAILY_PROGRAMME) {
    if (todayAtBD(slot.time).getTime() <= now.getTime()) {
      current = slot;
    } else if (!next) {
      next = slot;
    }
  }

  const nextSlot = next ?? DAILY_PROGRAMME[0];
  const nextDate = todayAtBD(nextSlot.time);
  let minutesUntil = diffMinutes(now, nextDate);
  if (minutesUntil < 0) {
    minutesUntil += 24 * 60;
  }

  return {
    clock: formatBDClock(now),
    isOpen: current !== null && current.kind !== "closes",
    currentName: current?.name ?? "Before Mangala Arati",
    nextName: nextSlot.name,
    nextTimeLabel: format12Hour(nextSlot.time),
    untilNext: formatFuture(minutesUntil),
  };
}

export default function LiveDarshanCard() {
  const [status, setStatus] = useState<LiveTempleStatus | null>(null);

  useEffect(() => {
    const refresh = () => setStatus(computeTempleStatus(nowBD()));
    refresh();
    const intervalId = window.setInterval(refresh, MINUTE_MS);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="bg-crimson-velvet sheet-overlap relative z-30 rounded-t-[2rem] pt-24 pb-32 text-cream-100 sm:rounded-t-[2.75rem] sm:pt-28 sm:pb-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-6">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-cream-100/80">
              Sandhyā Arati · Evening Kīrtan
            </p>
            <h2 className="mt-3 font-display-soft text-4xl font-extrabold text-cream-100 sm:text-5xl">
              Live darshan from the mandir.
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-cream-100/85 sm:text-lg">
              Evening arati, kīrtan, and major festival broadcasts go live from
              Sri Sri Radha Madhava Mandir on our Facebook page and Gauradesh
              TV. Join wherever you are.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="https://www.facebook.com/iyfsyl"
                target="_blank"
                rel="noreferrer"
                className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full bg-cream-100 px-6 py-2.5 text-sm font-semibold text-maroon-800 transition-colors hover:bg-cream-50"
              >
                <span>Watch on Facebook</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="https://www.youtube.com/results?search_query=gauradesh+tv"
                target="_blank"
                rel="noreferrer"
                className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream-100/35 px-6 py-2.5 text-sm font-medium text-cream-100 transition-colors hover:bg-cream-100/10"
              >
                <span>Gauradesh TV</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          {/* Real Bangladesh time & daily arati ledger */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-cream-100/20 bg-maroon-950/35 p-7 backdrop-blur-sm sm:p-9">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-cream-100/20 pb-5">
                <div>
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-cream-200/85">
                    Today in Sylhet (BST)
                  </p>
                  <p className="mt-1 font-display-soft text-3xl font-bold tabular-nums text-cream-100">
                    {status ? status.clock : "Daily Arati Schedule"}
                  </p>
                </div>
                {status && (
                  <span
                    className={`rounded-full border px-3 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.16em] ${
                      status.isOpen
                        ? "border-cream-100/40 bg-cream-100/15 text-cream-100"
                        : "border-cream-100/20 bg-cream-100/5 text-cream-100/75"
                    }`}
                  >
                    {status.isOpen ? "Darshan Open" : "Temple Resting"}
                  </span>
                )}
              </div>

              {status && (
                <div className="mt-5 grid gap-4 border-b border-cream-50/15 pb-5 sm:grid-cols-2">
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-cream-50/55">
                      Current Period
                    </p>
                    <p className="mt-1 font-serif text-xl text-cream-50">
                      {status.currentName}
                    </p>
                  </div>
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-cream-50/55">
                      Next Offering · {status.untilNext}
                    </p>
                    <p className="mt-1 font-serif text-xl text-saffron-200">
                      {status.nextName}{" "}
                      <span className="font-sans text-xs tabular-nums text-cream-50/65">
                        ({status.nextTimeLabel})
                      </span>
                    </p>
                  </div>
                </div>
              )}

              <ul className="mt-5 divide-y divide-cream-50/10">
                {KEY_ARATIS.map((slot) => (
                  <li
                    key={slot.name}
                    className="flex items-baseline justify-between py-2.5 text-sm"
                  >
                    <span className="font-serif text-lg text-cream-50/90">
                      {slot.name}
                    </span>
                    <span className="font-sans text-xs tabular-nums tracking-wider text-cream-50/65">
                      {slot.time}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center justify-between pt-2">
                <span className="text-xs text-cream-50/55">
                  Bangladesh Standard Time (UTC+6)
                </span>
                <Link
                  href="/schedule"
                  className="focus-saffron text-xs font-medium uppercase tracking-[0.18em] text-saffron-200 transition-colors hover:text-cream-50"
                >
                  Full schedule →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
