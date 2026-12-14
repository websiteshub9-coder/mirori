"use client";

import type { ReactNode } from "react";

import { trackEvent } from "@/lib/analytics/events";

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  location?: string;
};

export function TrackedTelLink({
  href,
  className,
  children,
  location = "content",
}: Props) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackEvent("telephone_click", { location })}
    >
      {children}
    </a>
  );
}
