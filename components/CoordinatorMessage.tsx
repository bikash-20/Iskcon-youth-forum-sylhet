"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import {
  ensureGsapRegistered,
  gsap,
  MOTION_ALLOWED_QUERY,
} from "@/lib/gsap";

const PORTRAIT_SCALE_START = 1.1;
const PORTRAIT_PARALLAX_PERCENT = 5;
const PARAGRAPH_DIM_OPACITY = 0.36;

export default function CoordinatorMessage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const portrait = portraitRef.current;
    const letter = letterRef.current;
    if (!section || !portrait || !letter) return;

    ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add(MOTION_ALLOWED_QUERY, () => {
      // Gentle internal parallax on the pinned portrait while the reader scrolls the letter.
      gsap.fromTo(
        portrait,
        { scale: PORTRAIT_SCALE_START, yPercent: -PORTRAIT_PARALLAX_PERCENT },
        {
          scale: 1,
          yPercent: PORTRAIT_PARALLAX_PERCENT,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );

      // Illuminate each paragraph as it enters the natural reading zone.
      const paragraphs = letter.querySelectorAll<HTMLElement>("[data-letter-p]");
      paragraphs.forEach((p) => {
        gsap.fromTo(
          p,
          { opacity: PARAGRAPH_DIM_OPACITY },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: p,
              start: "top 86%",
              end: "top 52%",
              scrub: true,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="sheet-overlap relative z-30 -mt-8 rounded-t-[2rem] bg-cream-50 pt-24 pb-28 sm:rounded-t-[2.75rem] sm:pt-32 sm:pb-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Pinned portrait column — kept free of ancestor transforms so sticky works */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-maroon-700/15 bg-cream-100">
              <div className="aspect-[3/4] w-full overflow-hidden">
                <div ref={portraitRef} className="h-full w-full will-change-transform">
                  <Image
                    src="/co-ordinator.jpg"
                    alt="Devarshi Srivas Dasa, Coordinator of ISKCON Youth Forum, Sylhet"
                    width={1536}
                    height={2048}
                    sizes="(min-width: 1024px) 32vw, 100vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-maroon-700/15 pt-4">
              <p className="font-display-soft text-2xl font-bold leading-snug text-maroon-800">
                Devarshi Srivas Dasa
              </p>
              <p className="mt-1 font-sans text-xs uppercase tracking-[0.18em] text-maroon-700/85">
                Coordinator · ISKCON Youth Forum, Sylhet
              </p>
            </div>
          </aside>

          {/* Editorial letter */}
          <article className="lg:col-span-8">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-maroon-700">
              From the Coordinator
            </p>
            <h2 className="mt-3 font-display-soft text-4xl font-extrabold text-maroon-800 sm:text-5xl lg:text-[3.5rem]">
              Connecting with your own heart.
            </h2>
            <p className="mt-3 font-serif text-xl italic text-maroon-700">
              A short letter, in person.
            </p>

            <div
              ref={letterRef}
              className="prose-spiritual mt-10 max-w-[58ch] text-base text-ink-800/90 sm:text-lg"
            >
              <p data-letter-p className="dropcap">
                In today&rsquo;s world, we have learned how to connect with
                everyone through technology, yet many of us struggle to connect
                with our own hearts. The Bhagavad-gītā reminds us that lasting
                peace is not found by chasing temporary achievements, but by
                awakening our eternal relationship with Śrī Kṛṣṇa.
              </p>

              <p data-letter-p>
                Through sincere chanting of the Holy Name, hearing transcendental
                wisdom, serving others with humility, and keeping the company of
                devotees, the heart gradually becomes peaceful, joyful, and
                filled with purpose.
              </p>

              <p data-letter-p>
                ISKCON Youth Forum Sylhet is more than a gathering — it is a
                spiritual family where young people grow together in devotion,
                character, and compassion. Whether you are taking your very first
                step on the spiritual path or have been practicing for many
                years, you are always welcome here. Come with an open heart, ask
                questions, chant with us, study the timeless wisdom of the
                Bhagavad-gītā, and experience the happiness that comes from
                serving the Supreme Lord with love.
              </p>

              <p data-letter-p>
                May Lord Śrī Kṛṣṇa bless you with wisdom to choose the right
                path, strength to walk it with determination, and devotion to
                remember Him in every moment of life. We look forward to
                welcoming you to ISKCON Youth Forum Sylhet.
              </p>
            </div>

            <div className="hairline my-12 max-w-[58ch]" />

            <div className="flex max-w-[58ch] flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-serif text-xl text-ink-800/80">
                  With warm regards,
                </p>
                <p className="mt-1.5 font-display-soft text-3xl font-extrabold text-maroon-800">
                  Devarshi Srivas Dasa
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-ink-800/60">
                  Coordinator · IYF Sylhet
                </p>
              </div>
              <p className="font-deva text-2xl text-maroon-700/80">
                हरे कृष्ण हरे कृष्ण
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
