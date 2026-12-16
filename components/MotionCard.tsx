"use client";

import { useEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";

const CARD_OFFSET_Y = 22;
const CARD_DURATION_S = 0.68;

type CardTag = "div" | "li" | "article";

type Props = {
  children: ReactNode;
  className?: string;
  /** Delay in seconds for sibling staggering */
  delay?: number;
  /** Enable subtle CSS lift on hover */
  hover?: boolean;
  as?: CardTag;
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className">;

/**
 * Scroll-triggered container for card surfaces using GSAP ScrollTrigger.
 * Clears inline transform after reveal so CSS hover states never conflict.
 */
export default function MotionCard({
  children,
  className = "",
  delay = 0,
  hover = true,
  as = "div",
  ...rest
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
        y: CARD_OFFSET_Y,
        duration: CARD_DURATION_S,
        delay,
        ease: EDITORIAL_EASE,
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, [delay]);

  const Tag = as as "div";
  const hoverClass = hover
    ? "transition-transform duration-300 ease-out hover:-translate-y-1"
    : "";

  return (
    <Tag
      ref={elRef as React.RefObject<HTMLDivElement>}
      className={`${hoverClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Tag>
  );
}
