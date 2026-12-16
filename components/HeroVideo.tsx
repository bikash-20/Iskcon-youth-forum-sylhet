"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";

const VIDEO_FALLBACK_TIMEOUT_MS = 1500;
const VIDEO_PARALLAX_PERCENT = 14;
const VIDEO_EXIT_SCALE = 1.08;
const CONTENT_PARALLAX_Y = -56;

function resumeAmbientVideo(video: HTMLVideoElement | null): void {
  if (!video || !video.paused) return;
  video.play().catch((err: unknown) => {
    // Low-power or strict autoplay browsers may pause decorative video; keep poster frame cleanly.
    if (err instanceof Error && err.name === "NotAllowedError") return;
  });
}

export default function HeroVideo() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const markReady = () => setVideoReady(true);
    if (video.readyState >= 2) {
      markReady();
    }

    resumeAmbientVideo(video);

    video.addEventListener("canplay", markReady);
    const fallbackTimer = window.setTimeout(markReady, VIDEO_FALLBACK_TIMEOUT_MS);

    return () => {
      video.removeEventListener("canplay", markReady);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const videoWrap = videoWrapRef.current;
    const content = contentRef.current;
    const veil = veilRef.current;
    if (!section || !videoWrap || !content || !veil) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      const lines = content.querySelectorAll("[data-hero-line]");
      gsap.from(lines, {
        opacity: 0,
        y: 26,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.12,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
      });

      // Use numeric scroll bounds (0 -> hero height) so sticky positioning
      // never shifts ScrollTrigger geometry during mid-page window resizes.
      const scrollTimeline = gsap.timeline({
        scrollTrigger: {
          start: 0,
          end: () => section.offsetHeight,
          scrub: true,
          onLeave: () => {
            const video = videoRef.current;
            if (video && !video.paused) video.pause();
          },
          onEnterBack: () => {
            resumeAmbientVideo(videoRef.current);
          },
        },
      });

      scrollTimeline
        .to(
          videoWrap,
          { yPercent: VIDEO_PARALLAX_PERCENT, scale: VIDEO_EXIT_SCALE, ease: "none" },
          0,
        )
        .to(content, { y: CONTENT_PARALLAX_Y, opacity: 0.2, ease: "none" }, 0)
        .to(veil, { opacity: 0.8, ease: "none" }, 0);
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="sticky top-0 z-10 isolate flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-ink-900"
    >
      <div
        ref={videoWrapRef}
        className="absolute inset-0 -z-10 will-change-transform"
      >
        <video
          ref={videoRef}
          className={`h-full w-full object-cover brightness-110 transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          src="/media/temple.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-900/40 via-ink-900/15 to-ink-900/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900/45 via-ink-900/15 to-transparent" />
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 bg-ink-900 opacity-0"
        />

        {!videoReady && (
          <div
            role="status"
            aria-label="Loading temple film"
            className="absolute inset-0 grid place-items-center bg-ink-900"
          >
            <div className="flex flex-col items-center gap-3">
              <span
                aria-hidden="true"
                className="animate-om font-deva text-5xl text-saffron-300/90"
              >
                ॐ
              </span>
              <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-cream-50/60">
                Sri Sri Radha Madhava Mandir
              </span>
            </div>
          </div>
        )}
      </div>

      <div
        ref={contentRef}
        className="mx-auto w-full max-w-7xl px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-36 lg:pb-24"
      >
        <div className="max-w-4xl">
          <p
            data-hero-line
            className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-saffron-200/95"
          >
            Sri Sri Radha Madhava Mandir · Jugaltila, Sylhet
          </p>

          <h1
            data-hero-line
            className="mt-5 font-display-soft text-5xl font-extrabold text-cream-100 sm:text-7xl lg:text-[5.25rem]"
          >
            A quieter path
            <br />
            for the next generation.
          </h1>

          <p
            data-hero-line
            className="mt-6 max-w-xl font-sans text-lg leading-relaxed text-cream-100/90 sm:text-xl"
          >
            ISKCON Youth Forum, Sylhet — a circle of students and young
            professionals reading scripture, singing kīrtan, and learning to
            live with intention.
          </p>

          <div
            data-hero-line
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/events"
              className="focus-saffron group inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-cream-100 px-7 py-3 text-sm font-semibold text-maroon-800 transition-colors hover:bg-cream-50"
            >
              <span>Upcoming Events</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
            <Link
              href="/schedule"
              className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream-50/40 px-7 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-cream-50/15"
            >
              Daily Schedule
            </Link>
          </div>
        </div>

        <div
          data-hero-line
          className="mt-14 flex items-end justify-between gap-6 border-t border-cream-50/20 pt-6 sm:mt-16"
        >
          <span className="font-deva text-lg text-saffron-200/90 sm:text-xl">
            हरे कृष्ण हरे कृष्ण
          </span>

          <a
            href="#pillars"
            className="focus-saffron group flex items-center gap-3 text-cream-50/80 transition-colors hover:text-cream-50"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.24em]">
              Scroll to explore
            </span>
            <span
              aria-hidden="true"
              className="relative h-8 w-px overflow-hidden bg-cream-50/30"
            >
              <span className="animate-scroll-line absolute inset-0 bg-saffron-300" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
