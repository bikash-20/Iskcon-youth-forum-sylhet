import Reveal from "./Reveal";
import { VERSE_OF_THE_DAY, THOUGHT_OF_THE_DAY } from "@/lib/content";

export default function VerseAndThought() {
  return (
    <section className="mx-auto mt-20 max-w-6xl px-5 sm:mt-24 sm:px-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="bg-crimson-velvet h-full rounded-3xl border border-cream-100/20 p-7 text-cream-100 shadow-soft sm:p-9">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-cream-200/85">
              Verse of the day
            </p>
            <p className="mt-5 font-deva text-3xl leading-snug text-cream-100 sm:text-4xl">
              {VERSE_OF_THE_DAY.sanskrit}
            </p>
            <p className="mt-3 font-serif italic text-cream-200/90">
              {VERSE_OF_THE_DAY.transliteration}
            </p>
            <p className="mt-5 text-base leading-relaxed text-cream-100/85">
              {VERSE_OF_THE_DAY.meaning}
            </p>
            <p className="mt-4 text-xs uppercase tracking-wider text-cream-200/75">
              — {VERSE_OF_THE_DAY.source}
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="h-full rounded-3xl border border-maroon-700/15 bg-cream-100 p-7 shadow-soft sm:p-9">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-maroon-700">
              Thought of the day
            </p>
            <p className="mt-5 font-display-soft text-2xl font-extrabold leading-snug text-maroon-800 sm:text-3xl">
              “{THOUGHT_OF_THE_DAY.text}”
            </p>
            <p className="mt-5 text-xs uppercase tracking-wider text-maroon-700/75">
              — {THOUGHT_OF_THE_DAY.source}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
