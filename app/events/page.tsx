import type { Metadata } from "next";
import Link from "next/link";
import MotionCard from "@/components/MotionCard";
import { UPCOMING_EVENTS } from "@/lib/content";
import { formatEventSchedule } from "@/lib/formatEventDate";

export const metadata: Metadata = {
  title: "Events & Festivals | ISKCON Youth Forum Sylhet · ISKCON Mandir",
  description:
    "Upcoming festivals, youth seminars, Krishna Leela Mela (Janmashtami), Narasimha Jayanti, and Sunday kirtans at Sri Sri Radha Madhava Mandir (Sylhet ISKCON Mondir).",
  keywords: [
    "iskcon sylhet events",
    "janmashtami sylhet iskcon",
    "kirtan sylhet",
    "iskcon youth forum sylhet events",
    "sylhet iskcon festival dates",
    "jugaltila mandir celebrations",
  ],
  alternates: {
    canonical: "/events",
  },
  openGraph: {
    title: "Events & Festivals | ISKCON Youth Forum Sylhet",
    description:
      "Celebrate festivals, attend Sunday kirtans, and participate in youth retreats at Sri Sri Radha Madhava Mandir.",
    url: "/events",
  },
};

export default function EventsPage() {
  return (
    <article className="paper">
      <div className="mx-auto max-w-4xl px-5 pt-20 pb-12 sm:pt-28">
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-maroon-700/80">
          ISKCON Youth Forum Sylhet · Festivals & Gatherings
        </p>
        <h1 className="mt-3 font-display-soft text-5xl font-extrabold text-maroon-800 sm:text-6xl">
          Festivals, Kīrtans & Youth Retreats
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800/80">
          Experience the spiritual calendar at Sri Sri Radha Madhava Mandir (Sylhet ISKCON Mondir) — Janmāṣṭamī Krishna Leela Mela,
          Nṛsiṁha Caturdaśī, Ratha-yātrā, Be SMART orientation, and Sunday youth kīrtans in Jugaltila.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-5 pb-24">
        <ul className="grid gap-5">
          {UPCOMING_EVENTS.map((e, i) => (
            <MotionCard
              key={e.slug}
              as="li"
              delay={i * 0.07}
              id={e.slug}
              className="h-full"
            >
            <div
              className={`h-full rounded-3xl border p-7 shadow-soft sm:p-8 ${
                e.isFeatured
                  ? "bg-crimson-velvet border-cream-100/20 text-cream-100"
                  : "border-maroon-700/15 bg-cream-100 text-ink-900"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p
                  className={`font-sans text-xs font-semibold uppercase tracking-[0.22em] ${
                    e.isFeatured ? "text-cream-200/85" : "text-maroon-700"
                  }`}
                >
                  {formatEventSchedule(e.start, "long")}
                </p>
                {e.isFeatured && (
                  <span className="rounded-full bg-cream-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-maroon-800">
                    Featured
                  </span>
                )}
              </div>
              <h2
                className={`mt-3 font-display-soft text-3xl font-extrabold ${
                  e.isFeatured ? "text-cream-100" : "text-maroon-800"
                }`}
              >
                <Link
                  href={`/events/${e.slug}`}
                  className={e.isFeatured ? "hover:text-cream-200" : "hover:text-maroon-600"}
                >
                  {e.title}
                </Link>
              </h2>
              <p
                className={`mt-1 text-sm ${
                  e.isFeatured ? "text-cream-100/75" : "text-ink-800/70"
                }`}
              >
                {e.location}
              </p>
              <p
                className={`mt-4 text-base leading-relaxed ${
                  e.isFeatured ? "text-cream-100/85" : "text-ink-800/90"
                }`}
              >
                {e.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/events/${e.slug}`}
                  className={`inline-flex items-center gap-2 text-sm font-semibold hover:underline ${
                    e.isFeatured ? "text-cream-100" : "text-maroon-700"
                  }`}
                >
                  More details →
                </Link>
                {e.registration && (
                  <Link
                    href={e.registration}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                      e.isFeatured
                        ? "bg-cream-100 text-maroon-800 hover:bg-cream-50"
                        : "bg-maroon-700 text-cream-100 hover:bg-maroon-800"
                    }`}
                  >
                    Register
                  </Link>
                )}
              </div>
            </div>
            </MotionCard>
          ))}
        </ul>
      </div>
    </article>
  );
}
