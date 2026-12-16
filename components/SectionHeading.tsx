"use client";

import { useEffect, useRef } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";

const REVEAL_OFFSET_Y = 18;
const REVEAL_DURATION_S = 0.72;
const STAGGER_S = 0.08;

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isCenter = align === "center";
  const isDark = tone === "dark";

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      const targets = root.querySelectorAll("[data-heading-line]");
      if (targets.length === 0) return;

      gsap.from(targets, {
        opacity: 0,
        y: REVEAL_OFFSET_Y,
        duration: REVEAL_DURATION_S,
        stagger: STAGGER_S,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 88%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`max-w-2xl ${isCenter ? "mx-auto text-center" : ""}`}
    >
      {eyebrow && (
        <p
          data-heading-line
          className={`font-sans text-[11px] font-semibold uppercase tracking-[0.24em] ${
            isDark ? "text-cream-200/85" : "text-maroon-700"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        data-heading-line
        className={`mt-3 font-display-soft text-3xl font-extrabold sm:text-4xl lg:text-[2.9rem] ${
          isDark ? "text-cream-100" : "text-maroon-800"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          data-heading-line
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            isCenter ? "mx-auto max-w-xl" : ""
          } ${isDark ? "text-cream-100/80" : "text-ink-800/80"}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
