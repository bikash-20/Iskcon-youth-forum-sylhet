"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import {
  EDITORIAL_EASE,
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from "@/lib/gsap";

const TRANSITION_DURATION_S = 0.36;

/**
 * Route-level fade transition driven by GSAP.
 * Intentionally animates opacity only (never transform) so descendant
 * `position: sticky` sections and stacking decks are never broken by an
 * ancestor containing block.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    ensureGsapRegistered();

    // Skip fade on initial SSR paint so LCP above the fold is immediate.
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const el = containerRef.current;
    if (!el || prefersReducedMotion()) {
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: TRANSITION_DURATION_S,
          ease: EDITORIAL_EASE,
          clearProps: "opacity",
          onComplete: () => {
            ScrollTrigger.refresh();
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [pathname]);

  return <div ref={containerRef}>{children}</div>;
}
