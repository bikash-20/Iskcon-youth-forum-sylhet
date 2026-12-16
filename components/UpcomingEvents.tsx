"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";
import { UPCOMING_EVENTS } from "@/lib/content";
import { formatEventSchedule } from "@/lib/formatEventDate";
import SectionHeading from "./SectionHeading";

const YEAR_PARALLAX_PERCENT = 22;
const EXIT_SCALE = 0.965;

export default function UpcomingEvents() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const yearRef = useRef<HTMLSpanElement | null>(null);

  const featured = UPCOMING_EVENTS.find((event) => event.isFeatured) ?? UPCOMING_EVENTS[0];
  const rest = UPCOMING_EVENTS.filter((event) => event.slug !== featured.slug);

  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    if (!section || !inner) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      const rows = inner.querySelectorAll("[data-event-row]");
      if (rows.length > 0) {
        gsap.from(rows, {
          opacity: 0,
          y: 22,
          duration: 0.72,
          stagger: 0.09,
          ease: EDITORIAL_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: inner,
            start: "top 78%",
            once: true,
          },
        });
      }

      if (yearRef.current) {
        gsap.fromTo(
          yearRef.current,
          { yPercent: -YEAR_PARALLAX_PERCENT },
          {
            yPercent: YEAR_PARALLAX_PERCENT,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }

      // Subtle depth recession as the parchment Coordinator section overlaps from below.
      gsap.to(inner, {
        scale: EXIT_SCALE,
        opacity: 0.78,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "bottom 75%",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-crimson-deep sheet-overlap relative z-20 overflow-x-clip rounded-t-[2rem] pt-24 pb-32 text-cream-100 sm:rounded-t-[2.75rem] sm:pt-32 sm:pb-40"
    >
      <span
        ref={yearRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-20 select-none font-display-soft text-[11rem] font-black leading-none text-cream-100/[0.06] sm:text-[18rem]"
      >
        2026
      </span>

      <div ref={innerRef} className="mx-auto max-w-7xl px-5 origin-top sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Upcoming Gatherings"
            title="Festivals, kīrtan & orientations."
            description="Open evenings and major celebrations at Sri Sri Radha Madhava Mandir."
            tone="dark"
          />
          <Link
            href="/events"
            className="focus-saffron group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-saffron-200 transition-colors hover:text-cream-50"
          >
            <span className="border-b border-saffron-200/40 pb-0.5 transition-colors group-hover:border-cream-50">
              View full calendar
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>

        {/* Featured spotlight */}
        <div
          data-event-row
          className="mt-14 border-y border-cream-50/15 py-10 sm:py-12"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-cream-100/35 bg-cream-100/15 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-cream-100">
                  Featured Festival
                </span>
                <span className="font-sans text-xs uppercase tracking-[0.2em] text-cream-100/75">
                  {formatEventSchedule(featured.start)}
                </span>
              </div>

              <h3 className="mt-5 font-display-soft text-4xl font-extrabold text-cream-100 sm:text-5xl">
                <Link
                  href={`/events/${featured.slug}`}
                  className="focus-saffron rounded-sm transition-colors hover:text-cream-200"
                >
                  {featured.title}
                </Link>
              </h3>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-100/85 sm:text-lg">
                {featured.description}
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <p className="font-sans text-xs uppercase tracking-[0.18em] text-cream-100/70">
                {featured.location}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/events/${featured.slug}`}
                  className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full bg-cream-100 px-6 py-2.5 text-sm font-semibold text-maroon-800 transition-colors hover:bg-cream-50"
                >
                  <span>Festival details</span>
                  <span aria-hidden="true">→</span>
                </Link>
                {featured.registration && (
                  <Link
                    href={featured.registration}
                    className="focus-saffron inline-flex min-h-[44px] items-center rounded-full border border-cream-100/35 px-6 py-2.5 text-sm font-medium text-cream-100 transition-colors hover:bg-cream-100/10"
                  >
                    Register
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Architectural ruled event index */}
        <ul className="divide-y divide-cream-50/15">
          {rest.map((event, index) => (
            <li key={event.slug} data-event-row>
              <Link
                href={`/events/${event.slug}`}
                className="focus-saffron group grid gap-4 py-8 transition-colors hover:bg-cream-50/[0.03] sm:px-4 lg:grid-cols-12 lg:items-baseline"
              >
                <div className="flex items-baseline gap-4 lg:col-span-4">
                  <span className="font-display-soft text-lg font-bold tabular-nums text-cream-200/80">
                    {String(index + 2).padStart(2, "0")}
                  </span>
                  <span className="font-sans text-xs uppercase tracking-[0.18em] text-cream-100/75">
                    {formatEventSchedule(event.start)}
                  </span>
                </div>

                <div className="lg:col-span-5">
                  <h3 className="font-display-soft text-2xl font-bold text-cream-100 transition-colors group-hover:text-cream-200 sm:text-3xl">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream-100/80">
                    {event.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:justify-end">
                  <span className="text-xs text-cream-100/65">
                    {event.location}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-base text-cream-100 transition-transform duration-200 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
