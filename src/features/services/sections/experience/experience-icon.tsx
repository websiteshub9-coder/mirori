import { stegaClean } from "next-sanity";

import { cn } from "@/lib/utils/cn";

type Props = {
  iconKey?: string | null;
  className?: string;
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
      {key === "motion" || key === "play" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M10.2 8.8v6.4l5-3.2z" />
        </>
      ) : key === "spin" ? (
        <>
          <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
          <path d="M19.5 4.5v3.8h-3.8" />
          <circle cx="12" cy="12" r="2.2" />
        </>
      ) : key === "share" ? (
        <>
          <circle cx="17.5" cy="6" r="2.3" />
          <circle cx="6.5" cy="12" r="2.3" />
          <circle cx="17.5" cy="18" r="2.3" />
          <path d="M8.6 10.9l6.8-3.8M8.6 13.1l6.8 3.8" />
        </>
      ) : key === "team" || key === "users" || key === "attendant" ? (
        <>
          <circle cx="9" cy="9" r="2.5" />
          <circle cx="16" cy="10" r="2" />
          <path d="M4.5 18c.8-2.4 2.7-3.5 4.5-3.5S13 15.6 13.8 18" />
          <path d="M14 14.8c1.4-.3 2.9.2 3.8 1.7" />
        </>
      ) : key === "location" || key === "map" ? (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </>
      ) : key === "camera" ? (
        <>
          <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
          <circle cx="12" cy="13" r="3.2" />
        </>
      ) : key === "hosted" || key === "settings" ? (
        <>
          <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="17" r="2" />
        </>
      ) : key === "platform" ? (
        <>
          <ellipse cx="12" cy="17" rx="8" ry="2.6" />
          <path d="M4 17v1.4c0 1.4 3.6 2.6 8 2.6s8-1.2 8-2.6V17" />
          <circle cx="12" cy="6.5" r="2" />
          <path d="M12 8.5v5M9.5 11h5" />
        </>
      ) : (
        <path d="M12 3.5l1.4 5.1L18.5 10l-5.1 1.4L12 16.5l-1.4-5.1L5.5 10l5.1-1.4L12 3.5zM18 15.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" />
      )}
    </svg>
  );
}
