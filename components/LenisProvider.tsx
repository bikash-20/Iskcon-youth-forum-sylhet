"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import type Lenis from "lenis";
import type { LenisOptions } from "lenis";

import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from "@/lib/gsap";
import { scrollToId, splitHash } from "@/lib/scroll";

const MS_PER_SECOND = 1000;
const REFRESH_SETTLE_MS = 180;

/**
 * Weighted editorial scroll tuned to pair cleanly with GSAP ScrollTrigger.
 * `autoRaf: false` is deliberate: GSAP's ticker drives `lenis.raf(...)` so
 * Lenis inertia and ScrollTrigger scrub calculations stay locked to one frame.
 */
const LENIS_OPTIONS: LenisOptions = {
  lerp: 0.085,
  duration: 1.35,
  easing: (t: number) => 1 - Math.pow(1 - t, 4),
  wheelMultiplier: 0.9,
  touchMultiplier: 1.35,
  smoothWheel: true,
  syncTouch: false,
  autoResize: true,
  autoRaf: false,
  respectReducedMotion: true,
  anchors: false,
};

let activeLenisInstance: Lenis | null = null;

/** Read-only accessor for the live Lenis instance (or null when inactive). */
export function getLenisInstance(): Lenis | null {
  return activeLenisInstance;
}

/**
 * Sits inside <ReactLenis> so `useLenis` subscribes to the active Lenis context
 * and relays every scroll frame directly to GSAP ScrollTrigger.
 */
function LenisScrollTriggerBridge() {
  useLenis((lenis) => {
    activeLenisInstance = lenis;
    ScrollTrigger.update();
  });

  useEffect(() => {
    return () => {
      activeLenisInstance = null;
    };
  }, []);

  return null;
}

export default function LenisProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<LenisRef | null>(null);

  // Drive Lenis from GSAP's ticker so ScrollTrigger scrub and smooth scroll
  // share the exact same requestAnimationFrame cycle with zero frame drift.
  useEffect(() => {
    ensureGsapRegistered();

    const update = (time: number) => {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) return;
      activeLenisInstance = lenis;
      lenis.raf(time * MS_PER_SECOND);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  // Re-measure ScrollTrigger positions after route changes and font settling.
  useEffect(() => {
    ensureGsapRegistered();
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, REFRESH_SETTLE_MS);

    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [pathname]);

  // Delegated click handler for same-page hash links (#section) so Lenis
  // accounts for the sticky header height instead of jumping raw.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor = findAnchorInPath(e.composedPath());
      if (!anchor || (anchor.target && anchor.target !== "_self")) return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const { path: targetPath, hash } = splitHash(href);
      if (!hash) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const currentPath = window.location.pathname;
      if ((targetPath || currentPath) !== currentPath) return;

      e.preventDefault();
      scrollToId(prefersReducedMotion() ? null : activeLenisInstance, hash, {
        immediate: prefersReducedMotion(),
      });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={LENIS_OPTIONS}>
      <LenisScrollTriggerBridge />
      {children}
    </ReactLenis>
  );
}

function findAnchorInPath(path: EventTarget[]): HTMLAnchorElement | null {
  for (const node of path) {
    if (node instanceof HTMLAnchorElement) return node;
  }
  return null;
}
