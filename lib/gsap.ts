import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const MOBILE_RESIZE_IGNORE = true;

let registered = false;

/**
 * Registers GSAP ScrollTrigger once on the client. Safe to call from any
 * client component or effect without duplicate plugin registration.
 */
export function ensureGsapRegistered(): void {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: MOBILE_RESIZE_IGNORE });
  registered = true;
}

export const MOTION_ALLOWED_QUERY = "(prefers-reduced-motion: no-preference)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const EDITORIAL_EASE = "power3.out";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export { gsap, ScrollTrigger };
