"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";
import { DEITIES } from "@/lib/content";
import SectionHeading from "./SectionHeading";

const WATERMARK_PARALLAX_PERCENT = 18;
const LEDGER_PARALLAX_PERCENT = -6;
const DESKTOP_MOTION_QUERY = `${MOTION_ALLOWED_QUERY} and (min-width: 1024px)`;

export default function AboutTeaser() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLParagraphElement | null>(null);
  const ledgerRef = useRef<HTMLElement | null>(null);
  const proseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      const blocks = proseRef.current?.querySelectorAll("[data-story-block]");
      if (blocks && blocks.length > 0) {
        gsap.from(blocks, {
          opacity: 0,
          y: 20,
          duration: 0.78,
          stagger: 0.1,
          ease: EDITORIAL_EASE,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
      }

      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { yPercent: -WATERMARK_PARALLAX_PERCENT },
          {
            yPercent: WATERMARK_PARALLAX_PERCENT,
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
    });

    // Subtle differential vertical speed on the secondary ledger column (desktop only).
    mm.add(DESKTOP_MOTION_QUERY, () => {
      if (!ledgerRef.current) return;
      gsap.fromTo(
        ledgerRef.current,
        { yPercent: Math.abs(LEDGER_PARALLAX_PERCENT) },
        {
          yPercent: LEDGER_PARALLAX_PERCENT,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 overflow-x-clip border-t border-maroon-700/10 bg-cream-50 py-24 sm:py-32"
    >
      {/* Background parallax Devanagari watermark */}
      <p
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-1/2 -z-10 -translate-y-1/2 select-none whitespace-nowrap font-deva text-[9rem] leading-none text-maroon-700/[0.04] sm:text-[14rem]"
      >
        सत्यं शिवं सुन्दरम्
      </p>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <div ref={proseRef} className="lg:col-span-7">
            <SectionHeading
              eyebrow="About IYF Sylhet"
              title="Where scripture meets the rhythm of a young life."
            />

            <div className="mt-8 max-w-[60ch] space-y-5 text-lg leading-relaxed text-ink-800/90">
              <p data-story-block className="dropcap">
                IYF Sylhet is the youth wing of ISKCON Sylhet — a spiritual
                community rooted in the everyday devotional life of Sri Sri
                Radha Madhava Mandir in Jugaltila. Most of us are university
                students or early in our careers; others are teachers, artists,
                and mentors. We gather for kīrtan, honest scriptural study, and
                the quieter work of becoming steadier human beings.
              </p>
              <p data-story-block>
                Our roots belong to the Brahma-Madhva-Gaudiya lineage of His
                Divine Grace A.C. Bhaktivedanta Swami Prabhupada. The practice
                is direct: hear the Bhagavad-gītā, chant the holy names, share
                prasādam together, and carry that clarity back into ordinary
                days.
              </p>
            </div>

            <div data-story-block className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/about"
                className="focus-saffron group inline-flex items-center gap-2 text-sm font-medium text-maroon-700 transition-colors hover:text-maroon-900"
              >
                <span className="border-b border-maroon-700/35 pb-0.5 transition-colors group-hover:border-maroon-900">
                  Read our story & lineage
                </span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link
                href="/programs"
                className="focus-saffron text-sm font-medium text-ink-800/70 transition-colors hover:text-maroon-700"
              >
                Explore youth courses
              </Link>
            </div>
          </div>

          <aside ref={ledgerRef} className="lg:col-span-5">
            <div className="bg-crimson-velvet rounded-3xl border border-cream-100/15 p-8 text-cream-100 shadow-[0_24px_56px_-24px_rgba(127,5,16,0.45)] sm:p-10">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-cream-200/85">
                  Presiding Deities
                </p>
                <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-cream-100/65">
                  Jugaltila Mandir
                </span>
              </div>

              <ul className="mt-6 divide-y divide-cream-100/15">
                {DEITIES.map((deity) => (
                  <li
                    key={deity.name}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <span className="font-display-soft text-lg font-bold text-cream-100">
                      {deity.name}
                    </span>
                    <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-cream-200/80">
                      {deity.note}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="my-7 h-px bg-cream-100/20" />

              <p className="font-deva text-2xl text-cream-100">
                सत्यं शिवं सुन्दरम्
              </p>
              <p className="mt-1.5 text-xs tracking-wide text-cream-100/75">
                Truth, goodness, and beauty — our threefold offering.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
