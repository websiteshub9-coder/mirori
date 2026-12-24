import type { ReactNode } from "react";

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  location?: string;
};

/** Clicks are counted by the site-wide listener in `lib/analytics/interactions.ts`. */
export function TrackedWhatsAppLink({
  href,
  className,
  children,
  location = "content",
}: Props) {
  return (
    <a
      href={href}
      className={className}
      rel="noopener noreferrer"
      target="_blank"
      data-analytics-area={location}
    >
      {children}
    </a>
  );
}
