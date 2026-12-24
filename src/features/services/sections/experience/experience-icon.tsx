import type { ReactNode } from "react";
import { stegaClean } from "next-sanity";

import { cn } from "@/lib/utils/cn";

type Props = {
  iconKey?: string | null;
  className?: string;
};

const SPARKLE = (
  <path d="M12 3.5l1.4 5.1L18.5 10l-5.1 1.4L12 16.5l-1.4-5.1L5.5 10l5.1-1.4L12 3.5zM18 15.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" />
);

const PLAY = (
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M10.2 8.8v6.4l5-3.2z" />
  </>
);

const TEAM = (
  <>
    <circle cx="9" cy="9" r="2.5" />
    <circle cx="16" cy="10" r="2" />
    <path d="M4.5 18c.8-2.4 2.7-3.5 4.5-3.5S13 15.6 13.8 18" />
    <path d="M14 14.8c1.4-.3 2.9.2 3.8 1.7" />
  </>
);

const LOCATION = (
  <>
    <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
    <circle cx="12" cy="11" r="2.2" />
  </>
);

const HOSTED = (
  <>
    <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="12" r="2" />
    <circle cx="18" cy="17" r="2" />
  </>
);

/** Line icons keyed by the Studio icon list (experienceIconOptions); aliases share drawings. */
const ICONS: Record<string, ReactNode> = {
  sparkle: SPARKLE,
  premium: SPARKLE,
  motion: PLAY,
  play: PLAY,
  spin: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v3.8h-3.8" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  share: (
    <>
      <circle cx="17.5" cy="6" r="2.3" />
      <circle cx="6.5" cy="12" r="2.3" />
      <circle cx="17.5" cy="18" r="2.3" />
      <path d="M8.6 10.9l6.8-3.8M8.6 13.1l6.8 3.8" />
    </>
  ),
  team: TEAM,
  users: TEAM,
  attendant: TEAM,
  location: LOCATION,
  map: LOCATION,
  camera: (
    <>
      <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),
  hosted: HOSTED,
  settings: HOSTED,
  platform: (
    <>
      <ellipse cx="12" cy="17" rx="8" ry="2.6" />
      <path d="M4 17v1.4c0 1.4 3.6 2.6 8 2.6s8-1.2 8-2.6V17" />
      <circle cx="12" cy="6.5" r="2" />
      <path d="M12 8.5v5M9.5 11h5" />
    </>
  ),
  magic: (
    <>
      <path d="M4.5 19.5l10-10" />
      <path d="M13 8l3 3" />
      <path d="M17.5 3.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6zM8 4l.4 1.3 1.3.4-1.3.4L8 7.4l-.4-1.3-1.3-.4 1.3-.4zM19 12.5l.4 1.3 1.3.4-1.3.4-.4 1.3-.4-1.3-1.3-.4 1.3-.4z" />
    </>
  ),
  video: (
    <>
      <rect x="3.5" y="6.5" width="12" height="11" rx="2" />
      <path d="M15.5 10.5l5-3v9l-5-3" />
    </>
  ),
  booth: (
    <>
      <rect x="6.5" y="3.5" width="11" height="17" rx="2.5" />
      <rect x="9" y="6.5" width="6" height="5" rx="1" />
      <circle cx="12" cy="15.5" r="1.6" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.7" />
      <path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4" />
    </>
  ),
  heart: (
    <path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z" />
  ),
  wedding: (
    <>
      <circle cx="9" cy="14" r="5" />
      <circle cx="15" cy="14" r="5" />
      <path d="M13.2 4.5h3.6l-1.8 2.5z" />
    </>
  ),
  party: (
    <>
      <path d="M4 20l4.5-12 7.5 7.5z" />
      <path d="M14 4.5c.6 1.2.4 2.4-.6 3.4M18 9c1-.4 2-.3 2.8.3M16.5 3.5v1M20.5 6.5h-1" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M3.5 9h17M12 9v11" />
      <path d="M12 9c-1.5-3.5-5-3.5-5-1.5S10 9 12 9zm0 0c1.5-3.5 5-3.5 5-1.5S14 9 12 9z" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      <path d="M12 13.2l.8 1.6 1.7.2-1.3 1.2.4 1.7-1.6-.9-1.6.9.4-1.7-1.3-1.2 1.7-.2z" />
    </>
  ),
  chat: (
    <>
      <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3v-3H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" />
      <path d="M8 10h8M8 13h5" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  lighting: (
    <>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.7.5 1.2 1.3 1.2 2.2v1.8h4v-1.8c0-.9.5-1.7 1.2-2.2A5.5 5.5 0 0 0 12 3.5z" />
    </>
  ),
  accessories: (
    <>
      <path d="M3.5 11.5h17" />
      <circle cx="7.5" cy="13.5" r="3.5" />
      <circle cx="16.5" cy="13.5" r="3.5" />
      <path d="M11 13c.6-.6 1.4-.6 2 0" />
    </>
  ),
  supplies: (
    <>
      <path d="M12 3.5l8 4v9l-8 4-8-4v-9z" />
      <path d="M4 7.5l8 4 8-4M12 11.5v9" />
    </>
  ),
};

/** Line icons for CMS icon keys; unknown or empty keys fall back to a sparkle. */
export function ExperienceIcon({ iconKey, className }: Props) {
  const key = stegaClean(iconKey)?.trim().toLowerCase() || "sparkle";
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-5 w-5", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-icon={key}
    >
      {Object.hasOwn(ICONS, key) ? ICONS[key] : SPARKLE}
    </svg>
  );
}
