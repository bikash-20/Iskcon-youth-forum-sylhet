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

export default function HeroVideo() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const markReady = () => setVideoReady(true);
    if (video.readyState >= 2) {
      markReady();
    }

    video.play().catch((err: unknown) => {
      // Autoplay can be rejected by strict browser policies; surface play button cleanly.
      if (err instanceof Error && err.name === "NotAllowedError") {
        setPlaying(false);
      }
    });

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
            const video = videoRef.current;
            if (video && !userPausedRef.current && video.paused) {
              video.play().catch(() => {
                setPlaying(false);
              });
            }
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
        .to(veil, { opacity: 0.85, ease: "none" }, 0);
    });

    return () => mm.revert();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
      return;
    }
    userPausedRef.current = true;
    video.pause();
    setPlaying(false);
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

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
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          src="/media/temple.mp4"
          autoPlay
          loop
          muted={muted}
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-900/60 via-ink-900/40 to-ink-900/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-900/65 via-ink-900/25 to-transparent" />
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
            className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-saffron-200/90"
          >
            Sri Sri Radha Madhava Mandir · Jugaltila, Sylhet
          </p>

          <h1
            data-hero-line
            className="mt-5 font-serif text-5xl text-cream-50 display-tight sm:text-7xl lg:text-[5.25rem]"
          >
            A quieter path
            <br />
            for the next generation.
          </h1>

          <p
            data-hero-line
            className="mt-6 max-w-xl font-serif text-xl leading-relaxed text-cream-50/85 sm:text-2xl"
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
              className="focus-saffron group inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-cream-50 px-7 py-3 text-sm font-medium text-ink-900 transition-colors hover:bg-saffron-100"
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
              className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full border border-cream-50/35 px-7 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-cream-50/10"
            >
              Daily Schedule
            </Link>
          </div>
        </div>

        <div
          data-hero-line
          className="mt-14 flex items-end justify-between gap-6 border-t border-cream-50/15 pt-6 sm:mt-16"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlayback}
              className="focus-saffron grid h-10 w-10 place-items-center rounded-full border border-cream-50/30 text-cream-50/85 transition-colors hover:bg-cream-50/10 hover:text-cream-50"
              aria-label={
                playing ? "Pause background temple video" : "Play background temple video"
              }
            >
              {playing ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="focus-saffron grid h-10 w-10 place-items-center rounded-full border border-cream-50/30 text-cream-50/85 transition-colors hover:bg-cream-50/10 hover:text-cream-50"
              aria-label={muted ? "Unmute temple video" : "Mute temple video"}
            >
              {muted ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 9v6h4l5 4V5L9 9H5z" fill="currentColor" stroke="none" />
                  <path d="M16 9l5 6M21 9l-5 6" strokeLinecap="round" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 9v6h4l5 4V5L9 9H5z" fill="currentColor" stroke="none" />
                  <path d="M16.5 8.5c1.5 1.5 1.5 5.5 0 7M19.5 6c3 3 3 9 0 12" strokeLinecap="round" />
                </svg>
              )}
            </button>

            <span className="hidden pl-2 font-deva text-xl text-saffron-200/85 sm:inline">
              हरे कृष्ण हरे कृष्ण
            </span>
          </div>

          <a
            href="#pillars"
            className="focus-saffron group flex items-center gap-3 text-cream-50/75 transition-colors hover:text-cream-50"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.24em]">
              Scroll to explore
            </span>
            <span
              aria-hidden="true"
              className="relative h-8 w-px overflow-hidden bg-cream-50/25"
            >
              <span className="animate-scroll-line absolute inset-0 bg-saffron-300" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
