"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";

import {
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
  ScrollTrigger,
} from "@/lib/gsap";
import PillarIcon, { type PillarIconName } from "./PillarIcons";

type SurfaceTone = "cream" | "crimson" | "alabaster" | "crimsonDeep";

type Pillar = {
  id: string;
  number: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  meta: string;
  href: string;
  cta: string;
  icon: PillarIconName;
  tone: SurfaceTone;
  external?: boolean;
};

const PILLARS: readonly Pillar[] = [
  {
    id: "pillar-daily",
    number: "01",
    category: "Daily Rhythm",
    title: "Daily Programs & Darshan",
    subtitle: "From 4:30 AM Mangala Arati to Shayan Arati.",
    description:
      "Arati, Tulasi puja, Śrīmad Bhāgavatam classes, and evening kīrtan form the quiet heartbeat of Sri Sri Radha Madhava Mandir every day.",
    meta: "Open daily · 4:30 AM – 1:00 PM & 4:00 PM – 8:30 PM",
    href: "/schedule",
    cta: "View daily schedule",
    icon: "lamp",
    tone: "cream",
  },
  {
    id: "pillar-smart",
    number: "02",
    category: "Flagship Course",
    title: "Be SMART Course",
    subtitle: "Simplicity · Modesty · Awareness · Regularity · Truthfulness",
    description:
      "A six-week journey turning five quiet virtues into daily habits through small-group reflection, mentoring, and satsanga.",
    meta: "6 weeks · Saturdays, 4:00 – 6:00 PM",
    href: "/programs#be-smart",
    cta: "Explore Be SMART",
    icon: "scripture",
    tone: "crimson",
  },
  {
    id: "pillar-discover",
    number: "03",
    category: "Bhagavad-gītā",
    title: "Discover Yourself",
    subtitle: "Six interactive sessions for curious minds, ages 15–35.",
    description:
      "Honest dialogue on life’s deeper questions — identity, purpose, karma, and practical spiritual living. No prior background required.",
    meta: "6 weekend sessions · Certificate awarded",
    href: "/programs#discover-yourself",
    cta: "Read syllabus",
    icon: "lotus",
    tone: "alabaster",
  },
  {
    id: "pillar-broadcast",
    number: "04",
    category: "Live Stream",
    title: "Gauradesh TV & Evening Kīrtan",
    subtitle: "Join Sandhyā Arati and festival broadcasts from anywhere.",
    description:
      "Tune in to live temple aratis, sacred lectures, and festival celebrations streamed across YouTube and our community channels.",
    meta: "Live streams · Evening Arati & Festivals",
    href: "https://www.youtube.com/results?search_query=gauradesh+tv",
    cta: "Watch on YouTube",
    icon: "broadcast",
    tone: "crimsonDeep",
    external: true,
  },
  {
    id: "pillar-mela",
    number: "05",
    category: "Annual Celebration",
    title: "Krishna Leela Mela",
    subtitle: "Janmāṣṭamī at Sri Sri Radha Madhava Mandir.",
    description:
      "Three evenings of abhishek, midnight arati, devotional theatre staged by IYF youth, and community prasādam shared freely with Sylhet.",
    meta: "25–27 August 2026 · Jugaltila Mandir",
    href: "/events/janmashtami-2026",
    cta: "Event details",
    icon: "festival",
    tone: "crimson",
  },
  {
    id: "pillar-visit",
    number: "06",
    category: "Visit Jugaltila",
    title: "Visit Sri Sri Radha Madhava Mandir",
    subtitle: "Opposite MAG Osmani Medical College, Gate No. 1.",
    description:
      "Ten minutes from Sylhet Railway Station. Step out of the city noise for darshan, quiet study, or Sunday evening courtyard kīrtan.",
    meta: "Jugaltila, Kajalshah · Sylhet 3140",
    href: "/visit",
    cta: "Directions & map",
    icon: "mandir",
    tone: "cream",
  },
];

const STACK_BASE_TOP_PX = 96;
const STACK_STEP_PX = 18;
const CARD_RECEDE_SCALE = 0.945;
const CARD_RECEDE_Y = -8;
const DESKTOP_QUERY = "(min-width: 1024px)";

const TONE_STYLES: Record<
  SurfaceTone,
  {
    card: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    body: string;
    meta: string;
    iconBox: string;
    cta: string;
    divider: string;
  }
> = {
  cream: {
    card: "bg-cream-100 border-maroon-700/15 text-ink-900",
    eyebrow: "text-maroon-700",
    title: "text-maroon-800",
    subtitle: "text-maroon-700/90",
    body: "text-ink-800/85",
    meta: "text-ink-700/75",
    iconBox: "border-maroon-700/20 bg-cream-50 text-maroon-700",
    cta: "text-maroon-800 group-hover:text-maroon-600",
    divider: "border-maroon-700/15",
  },
  alabaster: {
    card: "bg-cream-50 border-maroon-700/20 text-ink-900",
    eyebrow: "text-maroon-700",
    title: "text-maroon-800",
    subtitle: "text-maroon-700/90",
    body: "text-ink-800/85",
    meta: "text-ink-700/75",
    iconBox: "border-maroon-700/20 bg-cream-100 text-maroon-700",
    cta: "text-maroon-800 group-hover:text-maroon-600",
    divider: "border-maroon-700/15",
  },
  crimson: {
    card: "bg-crimson-velvet border-cream-100/20 text-cream-100",
    eyebrow: "text-cream-100/80",
    title: "text-cream-100",
    subtitle: "text-cream-200",
    body: "text-cream-100/85",
    meta: "text-cream-100/70",
    iconBox: "border-cream-100/25 bg-cream-100/10 text-cream-100",
    cta: "text-cream-100 group-hover:text-cream-200",
    divider: "border-cream-100/20",
  },
  crimsonDeep: {
    card: "bg-crimson-deep border-cream-100/20 text-cream-100",
    eyebrow: "text-cream-200/85",
    title: "text-cream-100",
    subtitle: "text-cream-200",
    body: "text-cream-100/85",
    meta: "text-cream-100/70",
    iconBox: "border-cream-100/25 bg-cream-100/10 text-cream-100",
    cta: "text-cream-100 group-hover:text-cream-200",
    divider: "border-cream-100/20",
  },
};

export default function StickyPillars() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const deck = deckRef.current;
    if (!section || !deck) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    // Update active index and progress rail across viewports when motion is allowed.
    mm.add(MOTION_ALLOWED_QUERY, () => {
      const cardNodes = Array.from(
        deck.querySelectorAll<HTMLElement>("[data-stack-card]"),
      );
      // Non-sticky static sentinels mark each card's true document-flow top edge
      // so ScrollTrigger.refresh() stays accurate even when cards are stuck mid-scroll.
      const sentinels = Array.from(
        deck.querySelectorAll<HTMLElement>("[data-stack-sentinel]"),
      );
      if (cardNodes.length === 0 || sentinels.length !== cardNodes.length) return;

      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: deck,
              start: "top 30%",
              end: "bottom 70%",
              scrub: true,
            },
          },
        );
      }

      cardNodes.forEach((card, index) => {
        const sentinel = sentinels[index];
        const nextSentinel = sentinels[index + 1];

        ScrollTrigger.create({
          trigger: sentinel,
          start: "top 50%",
          endTrigger: nextSentinel ?? deck,
          end: nextSentinel ? "top 50%" : "bottom 50%",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });

        const surface = card.querySelector<HTMLElement>("[data-stack-surface]");
        const scrim = card.querySelector<HTMLElement>("[data-stack-scrim]");
        if (!nextSentinel || !surface) return;

        // As the incoming card overlaps this sticky card, recede it subtly in depth.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: nextSentinel,
            start: "top 92%",
            end: "top 24%",
            scrub: true,
          },
        });

        tl.to(
          surface,
          {
            scale: CARD_RECEDE_SCALE,
            y: CARD_RECEDE_Y,
            ease: "none",
          },
          0,
        );

        if (scrim) {
          tl.to(scrim, { opacity: 0.14, ease: "none" }, 0);
        }
      });
    });

    // Ensure progress rail starts cleanly even on narrow screens without lag.
    mm.add(DESKTOP_QUERY, () => {
      ScrollTrigger.refresh();
    });

    return () => mm.revert();
  }, []);

  const currentNumber = String(activeIndex + 1).padStart(2, "0");
  const totalNumber = String(PILLARS.length).padStart(2, "0");

  return (
    <section
      id="pillars"
      ref={sectionRef}
      className="sheet-overlap relative z-20 rounded-t-[2rem] bg-cream-50 pt-20 pb-24 sm:rounded-t-[2.75rem] sm:pt-28 sm:pb-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Pinned left narrative rail */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-maroon-700/80">
                Life at the Mandir
              </p>
              <h2 className="mt-3 font-display-soft text-4xl font-extrabold text-maroon-800 sm:text-5xl">
                Six ways to walk with IYF Sylhet.
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-ink-800/80 sm:text-lg">
                Start wherever feels natural — a quiet morning darshan, a six-week
                course on the Bhagavad-gītā, or Sunday evening kīrtan in the
                temple courtyard.
              </p>

              {/* Scroll-linked progress index (desktop) */}
              <div className="mt-10 hidden lg:block">
                <div className="flex items-baseline justify-between border-b border-maroon-700/15 pb-3">
                  <span className="font-sans text-[11px] uppercase tracking-[0.22em] text-ink-800/55">
                    Chapter index
                  </span>
                  <span className="font-serif text-xl tabular-nums text-maroon-700">
                    {currentNumber}
                    <span className="mx-1 text-ink-800/35">/</span>
                    <span className="text-ink-800/55">{totalNumber}</span>
                  </span>
                </div>

                <div className="relative mt-5 pl-5">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-0 top-1 w-px bg-maroon-700/15"
                  />
                  <span
                    ref={progressBarRef}
                    aria-hidden="true"
                    className="absolute bottom-1 left-0 top-1 w-px origin-top scale-y-0 bg-maroon-700"
                  />
                  <ol className="space-y-3">
                    {PILLARS.map((pillar, i) => {
                      const isActive = i === activeIndex;
                      return (
                        <li key={pillar.id}>
                          <a
                            href={`#${pillar.id}`}
                            className={`focus-saffron flex items-baseline gap-3 rounded-sm text-sm transition-colors ${
                              isActive
                                ? "font-medium text-maroon-800"
                                : "text-ink-800/55 hover:text-ink-900"
                            }`}
                          >
                            <span className="font-sans text-[11px] tabular-nums tracking-[0.14em]">
                              {pillar.number}
                            </span>
                            <span>{pillar.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky stacking cards column */}
          <div ref={deckRef} className="lg:col-span-7">
            {PILLARS.map((pillar, index) => {
              const tone = TONE_STYLES[pillar.tone];
              const stickyTopPx = STACK_BASE_TOP_PX + index * STACK_STEP_PX;
              const isLast = index === PILLARS.length - 1;

              return (
                <Fragment key={pillar.id}>
                  {/* Non-sticky anchor & ScrollTrigger sentinel at natural flow edge */}
                  <div
                    id={pillar.id}
                    data-stack-sentinel
                    aria-hidden="true"
                    className="h-0 w-full scroll-mt-28"
                  />
                  <div
                    data-stack-card
                    style={{ top: `${stickyTopPx}px`, zIndex: 10 + index }}
                    className={`sticky ${isLast ? "" : "mb-10 sm:mb-14"}`}
                  >
                    <Link
                      href={pillar.href}
                      target={pillar.external ? "_blank" : undefined}
                      rel={pillar.external ? "noreferrer" : undefined}
                      data-stack-surface
                      className={`focus-saffron group relative block origin-top overflow-hidden rounded-3xl border p-7 shadow-[0_20px_50px_-24px_rgba(26,20,16,0.28)] transition-colors sm:p-10 ${tone.card}`}
                    >
                      <div
                        data-stack-scrim
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-ink-900 opacity-0"
                      />

                      <div className="relative flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-serif text-xl tabular-nums ${tone.eyebrow}`}
                          >
                            {pillar.number}
                          </span>
                          <span
                            className={`font-sans text-[11px] font-medium uppercase tracking-[0.22em] ${tone.eyebrow}`}
                          >
                            {pillar.category}
                          </span>
                        </div>

                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${tone.iconBox}`}
                        >
                          <PillarIcon name={pillar.icon} className="h-4 w-4" />
                        </span>
                      </div>

                      <h3
                        className={`relative mt-7 font-display-soft text-3xl font-extrabold sm:text-4xl ${tone.title}`}
                      >
                        {pillar.title}
                      </h3>

                      <p
                        className={`relative mt-2.5 font-serif text-lg italic ${tone.subtitle}`}
                      >
                        {pillar.subtitle}
                      </p>

                      <p
                        className={`relative mt-4 max-w-xl text-base leading-relaxed ${tone.body}`}
                      >
                        {pillar.description}
                      </p>

                      <div
                        className={`relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${tone.divider}`}
                      >
                        <span className={`font-sans text-xs ${tone.meta}`}>
                          {pillar.meta}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${tone.cta}`}
                        >
                          <span>{pillar.cta}</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover:translate-x-1"
                          >
                            {pillar.external ? "↗" : "→"}
                          </span>
                        </span>
                      </div>
                    </Link>
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
