"use client";

import { useId } from "react";

/**
 * Recognisable filled brand marks for social platforms.
 * Sized via `className` on the SVG; colour is baked into each mark.
 */
export function BrandSocialIcon({
  platform,
  className = "h-6 w-6",
}: {
  platform: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const key = platform.trim().toLowerCase();

  if (key.includes("instagram")) {
    const gradId = `mirori-ig-${uid}`;
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <defs>
          <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${gradId})`} />
        <circle cx="12" cy="12" r="4.15" fill="none" stroke="#fff" strokeWidth="1.7" />
        <circle cx="17.35" cy="6.65" r="1.15" fill="#fff" />
      </svg>
    );
  }

  if (key.includes("facebook")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#1877F2" />
        <path
          fill="#fff"
          d="M15.1 12.55h-1.8v6.2h-2.55v-6.2H9.3v-2.15h1.45V8.95c0-1.45.7-2.7 2.85-2.7h1.7v2.15h-1.15c-.55 0-.75.25-.75.8v1.2h1.95l-.25 2.15z"
        />
      </svg>
    );
  }

  if (key.includes("linkedin")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#0A66C2" />
        <path
          fill="#fff"
          d="M8.05 10.15H5.9V18.1h2.15V10.15zM6.97 6.1a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zM18.1 13.35c0-2.35-1.25-3.45-2.95-3.45-1.05 0-1.75.55-2.1 1.15V10.15h-2.15c.05.85 0 7.95 0 7.95h2.15v-4.45c0-.25.05-.45.1-.6.2-.45.65-.95 1.4-.95.95 0 1.35.7 1.35 1.8V18.1h2.2v-4.75z"
        />
      </svg>
    );
  }

  if (key.includes("tiktok")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111" />
        <path
          fill="#25F4EE"
          d="M16.05 7.85c.85 1.05 2.05 1.75 3.4 1.9v2.15c-1.2-.05-2.3-.4-3.25-.95v4.55c0 2.85-2.3 5.15-5.15 5.15S5.9 18.35 5.9 15.5c0-2.85 2.3-5.15 5.15-5.15.25 0 .5.05.75.05v2.25c-.25-.05-.5-.1-.75-.1-1.6 0-2.9 1.3-2.9 2.9s1.3 2.9 2.9 2.9 2.9-1.3 2.9-2.9V5.35h2.25c.05.85.3 1.65.85 2.5z"
        />
        <path
          fill="#FE2C55"
          d="M15.4 7.15c.85 1.05 2.05 1.75 3.4 1.9v2.15c-1.2-.05-2.3-.4-3.25-.95v4.55c0 2.85-2.3 5.15-5.15 5.15-.85 0-1.65-.2-2.35-.6 1.05.9 2.4 1.45 3.9 1.45 2.85 0 5.15-2.3 5.15-5.15V7.15h-1.7z"
          opacity="0.95"
        />
        <path
          fill="#fff"
          d="M14.75 6.55c.85 1.05 2.05 1.75 3.4 1.9v1.55c-1.2-.05-2.3-.4-3.25-.95v4.95c0 2.85-2.3 5.15-5.15 5.15S4.6 17.85 4.6 15c0-2.85 2.3-5.15 5.15-5.15.25 0 .5.05.75.05v1.65c-.25-.05-.5-.1-.75-.1-1.6 0-2.9 1.3-2.9 2.9s1.3 2.9 2.9 2.9 2.9-1.3 2.9-2.9V4.75h2.1v1.8z"
        />
      </svg>
    );
  }

  if (key.includes("x") || key.includes("twitter")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#111" />
        <path
          fill="#fff"
          d="M16.85 7.1h1.55l-3.4 3.9 4 5.3h-3.15l-2.45-3.2-2.85 3.2H8.95l3.65-4.1-3.85-5.1h3.2l2.25 2.95 2.65-2.95zm-.55 8.25h.85L9.75 8.05h-.9l6.45 7.3z"
        />
      </svg>
    );
  }

  if (key.includes("youtube")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <rect x="2" y="4.5" width="20" height="15" rx="4" fill="#FF0000" />
        <path fill="#fff" d="M10.2 8.9v6.2l5.4-3.1-5.4-3.1z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <circle cx="12" cy="12" r="9" fill="#4665F0" />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        d="M12 7.5v9M7.5 12h9"
        strokeLinecap="round"
      />
    </svg>
  );
}
