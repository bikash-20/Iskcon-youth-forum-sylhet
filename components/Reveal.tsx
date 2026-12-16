"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";

const DEFAULT_OFFSET_Y = 20;
const REVEAL_DURATION_S = 0.72;
const MS_PER_SECOND = 1000;

type RevealTag = "div" | "section" | "article" | "aside" | "li" | "header" | "p";

type Props = {
  children: ReactNode;
  /** Delay in milliseconds for sibling staggering */
  delay?: number;
  /** Vertical travel in pixels */
  y?: number;
  className?: string;
  as?: RevealTag;
  once?: boolean;
};

/**
 * Scroll-triggered editorial reveal powered by GSAP ScrollTrigger.
 * Respects prefers-reduced-motion via gsap.matchMedia so content is always
 * immediately readable when motion is reduced or JS is unavailable.
 */
export default function Reveal({
  children,
  delay = 0,
  y = DEFAULT_OFFSET_Y,
  className = "",
  as = "div",
  once = true,
}: Props) {
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      gsap.from(el, {
        opacity: 0,
        y,
        duration: REVEAL_DURATION_S,
        delay: delay / MS_PER_SECOND,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once,
          toggleActions: once ? "play none none none" : "play none none reverse",
        },
      });
    });

    return () => mm.revert();
  }, [delay, y, once]);

  const Tag = as as "div";

  return (
    <Tag ref={elRef as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  );
}
