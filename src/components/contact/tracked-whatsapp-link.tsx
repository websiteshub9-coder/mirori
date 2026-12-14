"use client";

import type { ReactNode } from "react";

import { trackEvent } from "@/lib/analytics/events";

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  location?: string;
};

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
      onClick={() => trackEvent("whatsapp_click", { location })}
    >
      {children}
    </a>
  );
}
