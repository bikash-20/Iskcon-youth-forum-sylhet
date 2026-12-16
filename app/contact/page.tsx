import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ContactForm from "@/components/ContactForm";
import VolunteerForm from "@/components/VolunteerForm";
import MotionCard from "@/components/MotionCard";

export const metadata: Metadata = {
  title: "Contact & Volunteer | ISKCON Youth Forum Sylhet (IYF Sylhet)",
  description:
    "Get in touch with ISKCON Youth Forum Sylhet (IYF Sylhet). Sign up as a volunteer, register for courses, or connect with Sri Sri Radha Madhava Mandir (Sylhet ISKCON Mondir), Jugaltila.",
  keywords: [
    "contact iskcon youth forum sylhet",
    "iyf sylhet phone number",
    "iskcon sylhet volunteer",
    "join iskcon youth forum sylhet",
    "sylhet iskcon contact",
    "iskcon youth forum whatsapp",
    "iskcon sylhet email",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Volunteer | ISKCON Youth Forum Sylhet",
    description:
      "Connect with ISKCON Youth Forum Sylhet for youth courses, seva opportunities, and volunteering.",
    url: "/contact",
  },
};

// Run cross-route hash scrolling (e.g. /contact#volunteer from the header).
// Page is a Server Component for metadata; this tiny client island runs after
// mount and consumes the Lenis context via `useLenis()` inside the hook.
import HashScrollIsland from "./HashScrollIsland";

export default function ContactPage() {
  return (
    <>
      <HashScrollIsland />
    <article className="paper">
      <div className="mx-auto max-w-4xl px-5 pt-20 pb-10 sm:pt-28">
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-maroon-700/80">
          Contact
        </p>
        <h1 className="mt-3 font-display-soft text-5xl font-extrabold text-maroon-800 sm:text-6xl">
          Write to us.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-800/80">
          For questions, course registrations, or to join the volunteer list,
          send us a note. We read every message.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-5 pb-24">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <ContactForm />
          </div>
          <aside className="lg:col-span-2">
            <MotionCard className="h-full">
            <div className="bg-crimson-velvet h-full rounded-3xl border border-cream-100/20 p-7 text-cream-100 shadow-soft">
              <SectionHeading
                eyebrow="Direct"
                title="Other ways to reach us"
                tone="dark"
              />
              <ul className="mt-6 space-y-4 text-sm">
                <li>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-cream-200/80">
                    Phone
                  </span>
                  <a
                    href="tel:+8801714101688"
                    className="text-cream-100 hover:underline"
                  >
                    +880 1714-101688
                  </a>
                </li>
                <li>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-cream-200/80">
                    Email
                  </span>
                  <a
                    href="mailto:iyfsylhet@gmail.com"
                    className="text-cream-100 hover:underline"
                  >
                    iyfsylhet@gmail.com
                  </a>
                </li>
                <li>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-cream-200/80">
                    Facebook
                  </span>
                  <a
                    href="https://www.facebook.com/iyfsyl"
                    target="_blank"
                    rel="noreferrer"
                    className="text-cream-100 hover:underline"
                  >
                    facebook.com/iyfsyl ↗
                  </a>
                </li>
              </ul>
              <div className="my-6 h-px bg-cream-100/20" />
              <p className="font-deva text-2xl text-cream-100">
                कृष्णं स्मर गच्छाम्यहम्
              </p>
              <p className="mt-1 text-xs text-cream-100/75">
                Remembering Krishna, I walk forward.
              </p>
            </div>
            </MotionCard>
          </aside>
        </div>

        <div id="volunteer" className="hairline my-16" />

        <SectionHeading
          eyebrow="Volunteer"
          title="Lend a hand at the temple."
          description="We always need help with kīrtan setup, festival logistics, prasādam, and youth outreach. Tell us a little about yourself."
        />
        <div className="mt-8">
          <VolunteerForm />
        </div>
      </div>
    </article>
    </>
  );
}