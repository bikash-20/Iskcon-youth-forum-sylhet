import type { Metadata } from "next";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import ProgramsDeck from "@/components/ProgramsDeck";
import { COURSES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Youth Programs & Courses | ISKCON Youth Forum Sylhet (IYF Sylhet)",
  description:
    "Explore youth courses by ISKCON Youth Forum Sylhet: Be SMART, Discover Yourself (DYS), Stress Management through Gita, Kirtan Club, and Leadership training at Sri Sri Radha Madhava Mandir.",
  keywords: [
    "iyf sylhet courses",
    "be smart course iskcon sylhet",
    "discover yourself course sylhet",
    "gita classes sylhet",
    "iskcon youth forum programs",
    "stress management through gita",
    "kirtan training sylhet",
  ],
  alternates: {
    canonical: "/programs",
  },
  openGraph: {
    title: "Youth Programs & Courses | ISKCON Youth Forum Sylhet",
    description:
      "Practical spiritual courses for students and young professionals at Sri Sri Radha Madhava Mandir, Sylhet.",
    url: "/programs",
  },
};

export default function ProgramsPage() {
  return (
    <article className="paper">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-12 sm:px-8 sm:pt-28">
        <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-maroon-700/80">
          Youth Programs & Courses · IYF Sylhet
        </p>
        <h1 className="mt-3 font-display-soft text-5xl font-extrabold text-maroon-800 sm:text-6xl">
          Youth Courses & Study Circles
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800/80">
          Short, practical courses held in person at Sri Sri Radha Madhava
          Mandir, Jugaltila. Newcomers and students are warmly welcome — no
          prior study required.
        </p>
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <ProgramsDeck courses={COURSES} />

        <div className="mt-20 border-t border-maroon-700/15 pt-16">
          <SectionHeading
            eyebrow="Curious but not yet ready?"
            title="Come to a satsanga first."
            description="All our courses are introduced at a public satsanga before each batch begins. You'll meet the teachers, see the material, and decide."
          />
          <div className="mt-6">
            <Link
              href="/events"
              className="focus-saffron inline-flex min-h-[44px] items-center gap-2 rounded-full border border-maroon-700/30 px-5 py-2.5 text-sm font-medium text-maroon-700 transition-colors hover:bg-maroon-700 hover:text-cream-50"
            >
              See upcoming orientations →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
