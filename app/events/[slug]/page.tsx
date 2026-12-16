import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MotionCard from "@/components/MotionCard";
import { EventSchema } from "@/components/JsonLd";
import { UPCOMING_EVENTS } from "@/lib/content";
import {
  formatEventSchedule,
  formatEventTime,
  isRecurringEvent,
} from "@/lib/formatEventDate";
import { SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return UPCOMING_EVENTS.map((e) => ({ slug: e.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const event = UPCOMING_EVENTS.find((e) => e.slug === params.slug);
  if (!event) return {};

  const title = `${event.title} | ISKCON Youth Forum Sylhet · Events`;
  const description = `${event.title} at ${event.location}, Sri Sri Radha Madhava Mandir (Sylhet ISKCON Mondir). ${event.description}`;

  return {
    title,
    description,
    keywords: [
      event.title.toLowerCase(),
      "iskcon youth forum sylhet",
      "iyf sylhet",
      "sylhet iskcon mondir",
      "iskcon sylhet events",
      "jugaltila festival",
    ],
    alternates: {
      canonical: `/events/${event.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/events/${event.slug}`,
      type: "article",
    },
  };
}

export default function EventDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const event = UPCOMING_EVENTS.find((e) => e.slug === params.slug);
  if (!event) notFound();

  return (
    <>
      <EventSchema
        title={event.title}
        description={event.description}
        start={event.start}
        end={event.end}
        location={event.location}
        url={`${SITE_URL}/events/${event.slug}`}
      />
      <article className="paper">
        <div className="mx-auto max-w-3xl px-5 pt-20 pb-10 sm:pt-28">
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm text-maroon-700 hover:underline"
          >
            ← All events
          </Link>
          <p className="mt-6 font-sans text-xs uppercase tracking-[0.22em] text-maroon-700/80">
            {formatEventSchedule(event.start, "long")}
            {event.end && !isRecurringEvent(event.start)
              ? ` — ${formatEventTime(event.end)}`
              : ""}
          </p>
          <h1 className="mt-3 font-display-soft text-5xl font-extrabold text-maroon-800 sm:text-6xl">
            {event.title}
          </h1>
          <p className="mt-3 text-sm text-ink-800/70">{event.location}</p>
        </div>

        <div className="mx-auto max-w-3xl px-5 pb-24 text-lg leading-relaxed text-ink-800/90">
          <p className="dropcap">{event.description}</p>

          {event.registration && (
            <MotionCard className="mt-10">
              <Link
                href={event.registration}
                className="inline-flex items-center gap-2 rounded-full bg-maroon-700 px-5 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-maroon-800"
              >
                Register your attendance →
              </Link>
            </MotionCard>
          )}

          <div className="hairline my-12" />

          <h2 className="font-serif text-2xl text-ink-900">
            A few things to know
          </h2>
          <ul className="mt-4 space-y-3 text-base">
            <li>· The temple is open to all — newcomers are warmly welcome.</li>
            <li>
              · Modest, comfortable clothing is appreciated; we sit on the
              floor for some kīrtans.
            </li>
            <li>
              · Prasādam is offered after sandhyā arati — please stay if you
              can.
            </li>
          </ul>
        </div>
      </article>
    </>
  );
}
