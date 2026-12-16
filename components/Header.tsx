"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLenis } from "lenis/react";

import { scrollToTop } from "@/lib/scroll";

const SCROLL_THRESHOLD_PX = 40;

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/programs", label: "Programs" },
  { href: "/schedule", label: "Schedule" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/visit", label: "Visit" },
  { href: "/contact", label: "Contact" },
] as const;

export default function Header() {
  const pathname = usePathname();
  const lenis = useLenis();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const overDarkHero = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    const syncScrollState = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    };
    syncScrollState();
    window.addEventListener("scroll", syncScrollState, { passive: true });
    return () => window.removeEventListener("scroll", syncScrollState);
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape for keyboard accessibility.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    scrollToTop(lenis ?? null, { immediate: true });
  }, [pathname, lenis]);

  const positionClass = isHome ? "fixed inset-x-0 top-0" : "sticky top-0";
  const surfaceClass = overDarkHero
    ? "bg-gradient-to-b from-ink-900/65 via-ink-900/25 to-transparent border-b border-transparent"
    : "bg-cream-50/95 backdrop-blur-md border-b border-maroon-700/15";

  return (
    <header
      className={`${positionClass} z-50 w-full transition-colors duration-300 ${surfaceClass}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-16 items-center justify-between sm:h-20">
          <Link
            href="/"
            className="focus-saffron group flex items-center gap-3 rounded-sm"
          >
            <span
              aria-hidden="true"
              className={`grid h-9 w-9 place-items-center rounded-full font-serif text-xl leading-none transition-colors duration-300 ${
                overDarkHero
                  ? "border border-cream-50/30 bg-cream-50/10 text-cream-50"
                  : "bg-maroon-700 text-cream-50"
              }`}
            >
              ॐ
            </span>
            <span className="flex flex-col leading-tight">
              <span
                className={`font-display-soft text-lg font-extrabold transition-colors duration-300 sm:text-xl ${
                  overDarkHero ? "text-cream-100" : "text-maroon-800"
                }`}
              >
                ISKCON Youth Forum
              </span>
              <span
                className={`text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 sm:text-[11px] ${
                  overDarkHero ? "text-cream-50/75" : "text-maroon-700/80"
                }`}
              >
                Sylhet · Jugaltila
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`focus-saffron relative py-1 text-[13px] font-medium tracking-[0.04em] transition-colors duration-200 ${
                    overDarkHero
                      ? active
                        ? "text-cream-50"
                        : "text-cream-50/75 hover:text-cream-50"
                      : active
                        ? "text-maroon-800"
                        : "text-ink-800/75 hover:text-maroon-700"
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left transition-transform duration-300 ${
                      overDarkHero ? "bg-saffron-300" : "bg-maroon-700"
                    } ${active ? "scale-x-100" : "scale-x-0"}`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center lg:flex">
            <Link
              href="/contact#volunteer"
              className={`focus-saffron inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
                overDarkHero
                  ? "bg-cream-100 text-maroon-800 hover:bg-cream-50"
                  : "bg-maroon-700 text-cream-100 hover:bg-maroon-800"
              }`}
            >
              Volunteer
            </Link>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`focus-saffron inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden ${
              overDarkHero
                ? "border-cream-50/30 text-cream-50 hover:bg-cream-50/10"
                : "border-maroon-700/20 text-maroon-800 hover:bg-maroon-700/5"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
              ) : (
                <path d="M4 8h16M4 16h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-maroon-700/15 bg-cream-50 lg:hidden"
        >
          <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
            <nav aria-label="Mobile" className="divide-y divide-maroon-700/10">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between py-2.5 text-base font-medium transition-colors ${
                      active
                        ? "text-maroon-700"
                        : "text-ink-900/85 hover:text-maroon-700"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-maroon-700/75">
                        Current
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <Link
              href="/contact#volunteer"
              className="focus-saffron mt-5 flex min-h-[44px] items-center justify-center rounded-full bg-maroon-700 px-5 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-maroon-800"
            >
              Volunteer with IYF Sylhet
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
