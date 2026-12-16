"use client";

import Link from "next/link";
import { useState } from "react";

import SectionHeading from "./SectionHeading";
import { FAQSchema } from "./JsonLd";

export const HOME_FAQS = [
  {
    question: "Where is ISKCON Sylhet (Sri Sri Radha Madhava Mandir) located?",
    answer:
      "ISKCON Sylhet — Sri Sri Radha Madhava Mandir — is located at Jugaltila, Kajalshah, Sylhet 3140, Bangladesh, right opposite MAG Osmani Medical College Hospital Gate No. 1. It is accessible within 10 minutes from Sylhet Railway Station by CNG.",
  },
  {
    question: "What is ISKCON Youth Forum Sylhet (IYF Sylhet)?",
    answer:
      "ISKCON Youth Forum Sylhet (IYF Sylhet) is the dedicated youth wing of ISKCON Sylhet. It provides students, graduates, and young professionals a welcoming space for Bhagavad-gita study, mantra meditation, kirtan sessions, stress management, and Vedic lifestyle training.",
  },
  {
    question:
      "What are the daily Darshan and Aarti timings at Sylhet ISKCON Mondir?",
    answer:
      "Daily temple schedule at Sri Sri Radha Madhava Mandir: Mangal Arati at 4:30 AM, Darshan Arati at 7:00 AM, Srimad Bhagavatam class at 8:00 AM, Raj Bhoga Arati at 11:45 AM, Dhoop Arati at 4:00 PM, Sandhya Arati at 6:30 PM, and temple closing at 8:30 PM. Timings may adjust slightly during major festivals.",
  },
  {
    question:
      "What programs and courses does IYF Sylhet conduct for youth?",
    answer:
      "IYF Sylhet offers several practical, value-based programs including the flagship 'Be SMART' course, 'Discover Yourself (DYS)', 'Stress Management through Gita', weekly Bhagavad-gita youth study circles, and traditional Kirtan & Mridanga workshops.",
  },
  {
    question: "How can I join or volunteer with ISKCON Youth Forum Sylhet?",
    answer:
      "Any student or young seeker is welcome to participate. You can attend the weekly Sunday kirtan and satsanga at 5:00 PM, fill out the volunteer form on our website, or message us directly on Facebook (@iyfsyl).",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="sheet-overlap relative z-30 -mt-8 rounded-t-[2rem] bg-cream-50 pt-24 pb-24 sm:rounded-t-[2.75rem] sm:pt-28 sm:pb-28">
      <FAQSchema faqs={HOME_FAQS} />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <SectionHeading
              eyebrow="Common Questions"
              title="Before your first visit."
              description="Practical details on visiting Sri Sri Radha Madhava Mandir, darshan hours, and joining youth programs."
            />
            <div className="mt-8 flex flex-wrap gap-5 text-sm">
              <Link
                href="/visit"
                className="focus-saffron font-medium text-maroon-700 underline-offset-4 hover:underline"
              >
                Map & directions →
              </Link>
              <Link
                href="/contact"
                className="focus-saffron font-medium text-ink-800/75 underline-offset-4 hover:text-maroon-700 hover:underline"
              >
                Ask a question
              </Link>
            </div>
          </div>

          <div className="border-t border-maroon-700/15 lg:col-span-8">
            {HOME_FAQS.map((faq, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-trigger-${index}`;

              return (
                <div
                  key={faq.question}
                  className="border-b border-maroon-700/15"
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="focus-saffron flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-maroon-700"
                    >
                      <span className="font-display-soft text-xl font-bold text-maroon-900 sm:text-2xl">
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-maroon-700 bg-maroon-700 text-cream-50"
                            : "border-maroon-700/20 text-maroon-700"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        >
                          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 pr-10 text-base leading-relaxed text-ink-800/80">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
