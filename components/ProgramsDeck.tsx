"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";

import type { CourseItem } from "@/lib/content";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
  ScrollTrigger,
} from "@/lib/gsap";

const CARD_RECEDE_SCALE = 0.965;
const STACK_BASE_TOP_PX = 96;
const STACK_STEP_PX = 16;

export default function ProgramsDeck({ courses }: { courses: CourseItem[] }) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const [activeSlug, setActiveSlug] = useState(courses[0]?.slug ?? "");

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      const sentinels = Array.from(
        deck.querySelectorAll<HTMLElement>("[data-course-sentinel]"),
      );
      const surfaces = Array.from(
        deck.querySelectorAll<HTMLElement>("[data-course-surface]"),
      );

      sentinels.forEach((sentinel, index) => {
        const slug = courses[index]?.slug;
        const nextSentinel = sentinels[index + 1];
        const surface = surfaces[index];

        if (slug) {
          ScrollTrigger.create({
            trigger: sentinel,
            start: "top 45%",
            endTrigger: nextSentinel ?? deck,
            end: nextSentinel ? "top 45%" : "bottom 45%",
            onEnter: () => setActiveSlug(slug),
            onEnterBack: () => setActiveSlug(slug),
          });
        }

        if (nextSentinel && surface) {
          gsap.to(surface, {
            scale: CARD_RECEDE_SCALE,
            ease: "none",
            scrollTrigger: {
              trigger: nextSentinel,
              start: "top 88%",
              end: "top 24%",
              scrub: true,
            },
          });
        }
      });
    });

    return () => mm.revert();
  }, [courses]);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
      <aside className="hidden lg:sticky lg:top-28 lg:col-span-3 lg:block">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-maroon-700/80">
          Curriculum Index
        </p>
        <ol className="mt-5 space-y-2.5 border-l border-maroon-700/15 pl-4">
          {courses.map((course, index) => {
            const isActive = course.slug === activeSlug;
            return (
              <li key={course.slug}>
                <a
                  href={`#${course.slug}`}
                  className={`focus-saffron block rounded-sm text-sm transition-colors ${
                    isActive
                      ? "font-medium text-maroon-800"
                      : "text-ink-800/55 hover:text-ink-900"
                  }`}
                >
                  <span className="mr-2 font-sans text-[11px] tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {course.title}
                </a>
              </li>
            );
          })}
        </ol>
      </aside>

      <div ref={deckRef} className="lg:col-span-9">
        {courses.map((course, index) => {
          const isLast = index === courses.length - 1;
          const stickyTopPx = STACK_BASE_TOP_PX + index * STACK_STEP_PX;

          return (
            <Fragment key={course.slug}>
              <div
                id={course.slug}
                data-course-sentinel
                aria-hidden="true"
                className="h-0 w-full scroll-mt-28"
              />
              <section
                style={{ top: `${stickyTopPx}px`, zIndex: 10 + index }}
                className={`lg:sticky ${isLast ? "" : "mb-8 sm:mb-10"}`}
              >
                <div
                  data-course-surface
                  className="origin-top rounded-3xl border border-maroon-700/15 bg-cream-50 p-7 shadow-[0_18px_46px_-24px_rgba(26,20,16,0.22)] sm:p-10"
                >
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="lg:max-w-xl">
                      <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-maroon-700/80">
                        Course {String(index + 1).padStart(2, "0")}
                      </p>
                      <h2 className="mt-2 font-serif text-3xl text-ink-900 sm:text-4xl">
                        {course.title}
                      </h2>
                      <p className="mt-2 font-serif text-base italic text-maroon-700">
                        {course.tagline}
                      </p>
                    </div>
                    <div className="text-sm text-ink-800/80 lg:text-right">
                      <p className="font-medium text-ink-900">{course.duration}</p>
                      {course.nextBatch && <p className="mt-1">{course.nextBatch}</p>}
                      {course.registration && (
                        <Link
                          href={course.registration}
                          className="focus-saffron mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-maroon-700 px-5 py-2 text-sm font-medium text-cream-50 transition-colors hover:bg-maroon-800"
                        >
                          <span>Register interest</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      )}
                    </div>
                  </div>

                  <p className="mt-6 text-base leading-relaxed text-ink-800/90">
                    {course.description}
                  </p>

                  <div className="hairline my-7" />

                  <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-maroon-700/80">
                    Syllabus overview
                  </p>
                  <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                    {course.modules.map((moduleName, moduleIdx) => (
                      <li
                        key={moduleName}
                        className="flex items-start gap-3 rounded-xl bg-cream-100/70 px-4 py-3 text-sm text-ink-800"
                      >
                        <span className="font-serif text-maroon-700">
                          {String(moduleIdx + 1).padStart(2, "0")}.
                        </span>
                        <span>{moduleName}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
