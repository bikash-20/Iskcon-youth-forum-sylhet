import Link from "next/link";

const SOCIAL_LINKS = [
  { href: "https://www.facebook.com/iyfsyl", label: "Facebook" },
  { href: "https://www.iskconsylhet.com", label: "iskconsylhet.com" },
  {
    href: "https://www.youtube.com/results?search_query=gauradesh+tv",
    label: "Gauradesh TV",
  },
] as const;

const EXPLORE_LINKS = [
  { href: "/about", label: "About IYF" },
  { href: "/programs", label: "Programs & Courses" },
  { href: "/schedule", label: "Daily Schedule" },
  { href: "/events", label: "Events & Festivals" },
  { href: "/gallery", label: "Gallery" },
  { href: "/visit", label: "Visit the Mandir" },
  { href: "/contact", label: "Contact & Volunteer" },
] as const;

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-30 border-t border-maroon-700/15 bg-cream-100/75">
      <div
        aria-hidden="true"
        className="overflow-hidden border-b border-maroon-700/10 py-3.5"
      >
        <p className="select-none whitespace-nowrap text-center font-deva text-xl text-maroon-700/30 [word-spacing:1.15em] sm:text-2xl">
          हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे · हरे राम हरे राम राम राम हरे हरे
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center rounded-full bg-maroon-700 font-serif text-xl leading-none text-cream-50"
              >
                ॐ
              </span>
              <span className="font-serif text-xl text-ink-900">
                ISKCON Youth Forum, Sylhet
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-800/80">
              The youth wing of ISKCON Sylhet at Sri Sri Radha Madhava Mandir,
              Jugaltila. A circle of students and young professionals studying
              scripture, singing kīrtan, and cultivating a purposeful life.
            </p>
            <p className="mt-4 font-deva text-xl text-maroon-700/90">
              सत्यं शिवं सुन्दरम्
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-maroon-700/80">
              Visit
            </h3>
            <address className="mt-4 not-italic text-sm leading-relaxed text-ink-800/80">
              Sri Sri Radha Madhava Mandir
              <br />
              Jugaltila, Kajalshah
              <br />
              Opposite Osmani Medical College, Gate No. 1
              <br />
              Sylhet 3140, Bangladesh
            </address>
            <div className="mt-4 flex flex-col gap-1 text-sm">
              <a
                href="tel:+8801714101688"
                className="w-fit text-maroon-700 transition-colors hover:text-maroon-900 hover:underline"
              >
                +880 1714-101688
              </a>
              <a
                href="tel:+8801718781144"
                className="w-fit text-maroon-700 transition-colors hover:text-maroon-900 hover:underline"
              >
                +880 1718-781144
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-maroon-700/80">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-ink-800/80 transition-colors hover:text-maroon-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-maroon-700/80">
              Channels
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-ink-800/75">
              Evening arati streams, kīrtan recordings, and festival updates.
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-maroon-700 transition-colors hover:text-maroon-900 hover:underline"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hairline my-12" />

        <div className="flex flex-col items-start justify-between gap-4 text-xs text-ink-800/65 sm:flex-row sm:items-end">
          <div>
            <p>
              © {year} ISKCON Youth Forum, Sylhet. Part of ISKCON, founded by
              His Divine Grace A.C. Bhaktivedanta Swami Prabhupada.
            </p>
            <p className="mt-2">
              Designed and developed by{" "}
              <a
                href="https://github.com/bikash-20"
                target="_blank"
                rel="noreferrer"
                className="font-serif text-base text-maroon-700 underline-offset-4 transition-colors hover:text-maroon-900 hover:underline"
              >
                Bikash Talukder
              </a>
              <span className="mx-2 text-ink-800/35">·</span>
              <a
                href="https://github.com/bikash-20/Iskcon-youth-forum-sylhet"
                target="_blank"
                rel="noreferrer"
                className="text-maroon-700 underline-offset-4 transition-colors hover:text-maroon-900 hover:underline"
              >
                Source on GitHub ↗
              </a>
            </p>
          </div>
          <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-ink-800/50">
            Sri Sri Radha Madhava Mandir · Sylhet 3140
          </p>
        </div>
      </div>
    </footer>
  );
}
