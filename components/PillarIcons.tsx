export type PillarIconName =
  | "lamp"
  | "scripture"
  | "lotus"
  | "broadcast"
  | "festival"
  | "mandir";

const ICON_PATHS: Record<PillarIconName, JSX.Element> = {
  lamp: (
    <>
      <path d="M12 4c1.6 2 2.4 3.4 2.4 4.8a2.4 2.4 0 1 1-4.8 0C9.6 7.4 10.4 6 12 4Z" />
      <path d="M4.5 14h15c-1.2 3.2-4 5-7.5 5s-6.3-1.8-7.5-5Z" />
      <path d="M8.5 19h7" />
    </>
  ),
  scripture: (
    <>
      <path d="M4 6.5C6.5 5.5 9.5 5.5 12 7c2.5-1.5 5.5-1.5 8-.5v11.5c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5V6.5Z" />
      <path d="M12 7v11.5" />
    </>
  ),
  lotus: (
    <>
      <path d="M12 4.5c2 2.6 2.8 5.2 2.8 7.5 0 2.5-1.2 4.5-2.8 5.5-1.6-1-2.8-3-2.8-5.5 0-2.3.8-4.9 2.8-7.5Z" />
      <path d="M9.4 15.8C6.6 15.3 4.8 13.1 4.2 9.8c2.6.5 4.4 2 5.4 4" />
      <path d="M14.6 15.8c2.8-.5 4.6-2.7 5.2-6-2.6.5-4.4 2-5.4 4" />
      <path d="M6 19h12" />
    </>
  ),
  broadcast: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M8.5 15.5a5 5 0 0 1 0-7" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M5.6 18.4a9 9 0 0 1 0-12.8" />
      <path d="M18.4 5.6a9 9 0 0 1 0 12.8" />
    </>
  ),
  festival: (
    <>
      <path d="M12 3v3M5.5 9.5h13" />
      <path d="M6 19V11a6 6 0 0 1 12 0v8" />
      <path d="M4 19h16" />
      <path d="M10 19v-4a2 2 0 0 1 4 0v4" />
    </>
  ),
  mandir: (
    <>
      <path d="M12 3.5c3.6 0 6.5 2.8 6.5 6.4 0 4.8-6.5 10.6-6.5 10.6S5.5 14.7 5.5 9.9c0-3.6 2.9-6.4 6.5-6.4Z" />
      <circle cx="12" cy="9.8" r="2.2" />
    </>
  ),
};

export default function PillarIcon({
  name,
  className = "h-5 w-5",
}: {
  name: PillarIconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}
