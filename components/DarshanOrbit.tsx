"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  DARSHAN_PORTRAITS,
  type DarshanPortrait,
} from "@/lib/darshanGallery";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
  prefersReducedMotion,
} from "@/lib/gsap";

const ORBIT_RADIUS_PERCENT = 40;
const FULL_CIRCLE_DEG = 360;
const START_OFFSET_DEG = -90;
const CONTINUOUS_ORBIT_SECONDS = 38;
const SNAP_DURATION_SECONDS = 0.85;
const HOVER_TIMESCALE = 0.16;
const SCROLL_RING_DRIFT_DEG = 32;

const STEP_DEG = FULL_CIRCLE_DEG / DARSHAN_PORTRAITS.length;

function getPolarPosition(index: number): { left: string; top: string } {
  const angleRad = ((index * STEP_DEG + START_OFFSET_DEG) * Math.PI) / 180;
  const x = 50 + ORBIT_RADIUS_PERCENT * Math.cos(angleRad);
  const y = 50 + ORBIT_RADIUS_PERCENT * Math.sin(angleRad);
  return { left: `${x.toFixed(3)}%`, top: `${y.toFixed(3)}%` };
}

/** Shortest signed angle delta so clicking a portrait never spins the long way round. */
function shortestAngleDelta(currentDeg: number, targetDeg: number): number {
  const diff = ((targetDeg - currentDeg) % FULL_CIRCLE_DEG + 540) % FULL_CIRCLE_DEG - 180;
  return diff;
}

export default function DarshanOrbit() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const decorRingRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const angleStateRef = useRef({ value: 0 });
  const spinTweenRef = useRef<gsap.core.Tween | null>(null);
  const snapTweenRef = useRef<gsap.core.Tween | null>(null);
  const pausedRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const syncTransforms = useCallback(() => {
    const angle = angleStateRef.current.value;
    if (ringRef.current) {
      gsap.set(ringRef.current, { rotation: angle });
    }
    // Counter-rotate every Deity portrait by -angle so every medallion stays dignified and upright.
    for (const node of itemRefs.current) {
      if (node) gsap.set(node, { rotation: -angle });
    }
  }, []);

  const startContinuousOrbit = useCallback(() => {
    if (pausedRef.current || prefersReducedMotion()) return;
    spinTweenRef.current?.kill();

    spinTweenRef.current = gsap.to(angleStateRef.current, {
      value: `+=${FULL_CIRCLE_DEG}`,
      duration: CONTINUOUS_ORBIT_SECONDS,
      ease: "none",
      repeat: -1,
      onUpdate: syncTransforms,
    });
  }, [syncTransforms]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    ensureGsapRegistered();
    syncTransforms();

    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      startContinuousOrbit();

      if (decorRingRef.current) {
        gsap.to(decorRingRef.current, {
          rotation: SCROLL_RING_DRIFT_DEG,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });

    return () => {
      spinTweenRef.current?.kill();
      snapTweenRef.current?.kill();
      mm.revert();
    };
  }, [startContinuousOrbit, syncTransforms]);

  const selectPortrait = useCallback(
    (index: number) => {
      const normalized =
        (index + DARSHAN_PORTRAITS.length) % DARSHAN_PORTRAITS.length;
      setActiveIndex(normalized);

      const targetDeg = -normalized * STEP_DEG;
      const delta = shortestAngleDelta(angleStateRef.current.value, targetDeg);

      spinTweenRef.current?.kill();
      snapTweenRef.current?.kill();

      if (prefersReducedMotion()) {
        angleStateRef.current.value = targetDeg;
        syncTransforms();
        return;
      }

      snapTweenRef.current = gsap.to(angleStateRef.current, {
        value: angleStateRef.current.value + delta,
        duration: SNAP_DURATION_SECONDS,
        ease: "power3.inOut",
        onUpdate: syncTransforms,
        onComplete: () => {
          if (!pausedRef.current) startContinuousOrbit();
        },
      });
    },
    [startContinuousOrbit, syncTransforms],
  );

  const togglePause = useCallback(() => {
    const nextPaused = !pausedRef.current;
    pausedRef.current = nextPaused;
    setPaused(nextPaused);

    if (nextPaused) {
      spinTweenRef.current?.pause();
    } else if (spinTweenRef.current) {
      spinTweenRef.current.resume();
    } else {
      startContinuousOrbit();
    }
  }, [startContinuousOrbit]);

  const handleOrbitHover = (hovering: boolean) => {
    if (pausedRef.current || !spinTweenRef.current) return;
    gsap.to(spinTweenRef.current, {
      timeScale: hovering ? HOVER_TIMESCALE : 1,
      duration: 0.45,
      ease: "power2.out",
    });
  };

  const active: DarshanPortrait = DARSHAN_PORTRAITS[activeIndex];
  const currentNum = String(activeIndex + 1).padStart(2, "0");
  const totalNum = String(DARSHAN_PORTRAITS.length).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      aria-label="Sacred Darshan of Sri Sri Radha Madhava"
      className="sheet-overlap relative z-20 overflow-x-clip rounded-t-[2rem] bg-cream-100 py-24 sm:rounded-t-[2.75rem] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Editorial intro + active portrait control card */}
          <div className="lg:col-span-5">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-maroon-700">
              Sacred Darshan
            </p>
            <h2 className="mt-3 font-display-soft text-4xl font-extrabold text-maroon-800 sm:text-5xl">
              Śrī Śrī Rādhā-Mādhava.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-800/80 sm:text-lg">
              Glimpses of Their Lordships in royal shringar — select any
              orbiting darshan to bring it to the center.
            </p>

            <div className="bg-crimson-velvet mt-8 rounded-3xl border border-cream-100/20 p-7 text-cream-100 shadow-[0_24px_54px_-24px_rgba(127,5,16,0.45)] sm:p-8">
              <div className="flex items-baseline justify-between gap-4 border-b border-cream-100/20 pb-4">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-cream-200/85">
                  {active.subtitle}
                </span>
                <span className="font-display-soft text-lg tabular-nums text-cream-100">
                  {currentNum}
                  <span className="mx-1 text-cream-100/45">/</span>
                  <span className="text-cream-100/70">{totalNum}</span>
                </span>
              </div>

              <p className="mt-5 font-deva text-2xl text-cream-200">
                {active.sanskrit}
              </p>
              <h3 className="mt-1.5 font-display-soft text-2xl font-bold text-cream-100 sm:text-3xl">
                {active.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-cream-100/85 sm:text-base">
                {active.caption}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-cream-100/20 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectPortrait(activeIndex - 1)}
                    aria-label="Previous darshan"
                    className="focus-saffron grid h-10 w-10 place-items-center rounded-full border border-cream-100/30 text-cream-100 transition-colors hover:bg-cream-100 hover:text-maroon-800"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M15 6l-6 6 6 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPortrait(activeIndex + 1)}
                    aria-label="Next darshan"
                    className="focus-saffron grid h-10 w-10 place-items-center rounded-full border border-cream-100/30 text-cream-100 transition-colors hover:bg-cream-100 hover:text-maroon-800"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M9 6l6 6-6 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={togglePause}
                    aria-pressed={paused}
                    aria-label={
                      paused
                        ? "Resume circular orbit rotation"
                        : "Pause circular orbit rotation"
                    }
                    className="focus-saffron inline-flex h-10 items-center gap-2 rounded-full border border-cream-100/30 px-4 text-xs font-semibold uppercase tracking-[0.16em] text-cream-100 transition-colors hover:bg-cream-100 hover:text-maroon-800"
                  >
                    {paused ? "Play" : "Pause"}
                  </button>
                </div>

                <Link
                  href="/gallery"
                  className="focus-saffron text-xs font-semibold uppercase tracking-[0.18em] text-cream-100 transition-colors hover:text-cream-200"
                >
                  Gallery →
                </Link>
              </div>
            </div>
          </div>

          {/* Circular rotation orbit stage */}
          <div className="lg:col-span-7">
            <div
              onPointerEnter={() => handleOrbitHover(true)}
              onPointerLeave={() => handleOrbitHover(false)}
              className="relative mx-auto h-[310px] w-[310px] sm:h-[450px] sm:w-[450px] lg:h-[540px] lg:w-[540px]"
            >
              {/* Outer concentric orbital guides with subtle scroll drift */}
              <div
                ref={decorRingRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-[9.5%] rounded-full border border-dashed border-maroon-700/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[24%] rounded-full border border-maroon-700/15"
              />

              {/* Central Spotlight Medallion */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[3px] border-maroon-700 bg-maroon-900 p-1 shadow-[0_24px_56px_-18px_rgba(127,5,16,0.45)]">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  {DARSHAN_PORTRAITS.map((portrait, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <div
                        key={portrait.id}
                        className={`absolute inset-0 transition-opacity duration-700 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        <Image
                          src={portrait.src}
                          alt={portrait.alt}
                          fill
                          sizes="(min-width: 1024px) 240px, (min-width: 640px) 200px, 140px"
                          style={{
                            objectPosition: portrait.objectPosition,
                            transformOrigin: portrait.transformOrigin,
                            transform: portrait.cropTransform,
                          }}
                          className="object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rotating Orbital Ring */}
              <div ref={ringRef} className="absolute inset-0 will-change-transform">
                {DARSHAN_PORTRAITS.map((portrait, index) => {
                  const isActive = index === activeIndex;
                  const pos = getPolarPosition(index);

                  return (
                    <div
                      key={portrait.id}
                      style={{ left: pos.left, top: pos.top }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      {/* Dedicated GSAP counter-rotation wrapper — free of CSS transform transitions */}
                      <div
                        ref={(el) => {
                          itemRefs.current[index] = el;
                        }}
                        className="will-change-transform"
                      >
                        <button
                          type="button"
                          onClick={() => selectPortrait(index)}
                          onFocus={() => handleOrbitHover(true)}
                          onBlur={() => handleOrbitHover(false)}
                          aria-label={`View ${portrait.title}`}
                          aria-pressed={isActive}
                          className={`focus-saffron group relative block h-[68px] w-[68px] overflow-hidden rounded-full bg-maroon-900 p-[3px] shadow-[0_14px_30px_-10px_rgba(71,2,8,0.45)] transition-[transform,opacity,box-shadow] duration-300 sm:h-[96px] sm:w-[96px] lg:h-[112px] lg:w-[112px] ${
                            isActive
                              ? "scale-110 ring-[3px] ring-maroon-600 ring-offset-2 ring-offset-cream-100"
                              : "opacity-90 ring-1 ring-maroon-700/25 hover:scale-105 hover:opacity-100"
                          }`}
                        >
                          <span className="relative block h-full w-full overflow-hidden rounded-full">
                            <Image
                              src={portrait.src}
                              alt={portrait.alt}
                              fill
                              sizes="(min-width: 1024px) 112px, (min-width: 640px) 96px, 68px"
                              style={{
                                objectPosition: portrait.objectPosition,
                                transformOrigin: portrait.transformOrigin,
                                transform: portrait.cropTransform,
                              }}
                              className="object-cover"
                            />
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
