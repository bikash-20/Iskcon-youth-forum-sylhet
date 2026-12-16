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
    <footer className="bg-crimson-velvet relative z-30 overflow-hidden rounded-t-[2rem] text-cream-100 sm:rounded-t-[2.75rem]">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 lg:pt-24 lg:pb-12">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center rounded-full bg-cream-100 font-serif text-xl font-bold leading-none text-maroon-800"
              >
                ॐ
              </span>
              <span className="font-display-soft text-2xl font-extrabold text-cream-100">
                ISKCON Youth Forum
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-100/80">
              The youth wing of ISKCON Sylhet at Sri Sri Radha Madhava Mandir,
              Jugaltila. A circle of students and young professionals studying
              scripture, singing kīrtan, and cultivating a purposeful life.
            </p>
            <p className="mt-5 font-deva text-xl text-cream-200/90">
              सत्यं शिवं सुन्दरम्
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display-soft text-xl font-extrabold text-cream-100">
              Explore
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream-100/80 transition-colors hover:text-cream-50"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display-soft text-xl font-extrabold text-cream-100">
              Visit
            </h3>
            <address className="mt-5 not-italic text-sm leading-relaxed text-cream-100/80">
              Sri Sri Radha Madhava Mandir
              <br />
              Jugaltila, Kajalshah
              <br />
              Opposite Osmani Medical College, Gate No. 1
              <br />
              Sylhet 3140, Bangladesh
            </address>
            <div className="mt-4 flex flex-col gap-1.5 text-sm">
              <a
                href="tel:+8801714101688"
                className="w-fit text-cream-100/90 transition-colors hover:text-cream-50 hover:underline"
              >
                +880 1714-101688
              </a>
              <a
                href="tel:+8801718781144"
                className="w-fit text-cream-100/90 transition-colors hover:text-cream-50 hover:underline"
              >
                +880 1718-781144
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display-soft text-xl font-extrabold text-cream-100">
              Stay in touch
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {SOCIAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-cream-100/85 transition-colors hover:text-cream-50"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monumental soft-serif wordmark echoing the cherry-crimson + cream aesthetic */}
        <div
          aria-hidden="true"
          className="mt-14 select-none pt-6 sm:mt-20"
        >
          <p className="font-display-soft text-[clamp(3.6rem,13.5vw,11rem)] font-black leading-[0.88] tracking-[-0.04em] text-cream-100">
            IYF Sylhet
          </p>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-cream-100/20 pt-6 text-xs text-cream-100/75 sm:flex-row sm:items-end">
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
                className="font-display-soft text-sm font-bold text-cream-100 underline-offset-4 transition-colors hover:underline"
              >
                Bikash Talukder
              </a>
              <span className="mx-2 text-cream-100/40">·</span>
              <a
                href="https://github.com/bikash-20/Iskcon-youth-forum-sylhet"
                target="_blank"
                rel="noreferrer"
                className="text-cream-100/90 underline-offset-4 transition-colors hover:underline"
              >
                Source on GitHub ↗
              </a>
            </p>
          </div>
          <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-cream-100/70">
            Sri Sri Radha Madhava Mandir · Sylhet 3140
          </p>
        </div>
      </div>
    </footer>
  );
}
