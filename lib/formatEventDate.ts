/**
 * Shared date/time formatters for events across the home page, /events list,
 * and /events/[slug] detail routes. Anchored to Asia/Dhaka so SSR and client
 * renders agree regardless of viewer timezone.
 */
const TEMPLE_TIMEZONE = "Asia/Dhaka";

export function isRecurringEvent(start: string): boolean {
  return start.startsWith("Every");
}

export function formatEventDate(
  iso: string,
  style: "short" | "long" = "short",
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return date.toLocaleDateString("en-GB", {
    timeZone: TEMPLE_TIMEZONE,
    weekday: style === "long" ? "long" : "short",
    day: "2-digit",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  });
}

export function formatEventTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-GB", {
    timeZone: TEMPLE_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatEventSchedule(
  start: string,
  style: "short" | "long" = "short",
): string {
  if (isRecurringEvent(start)) return start;
  return `${formatEventDate(start, style)} · ${formatEventTime(start)}`;
}
