"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { cn } from "@/lib/utils/cn";

type Props = {
  fallbackHref: string;
  label?: string;
  className?: string;
};

function hasInternalReferrer(): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  const referrer = document.referrer;
  if (!referrer) return false;
  try {
    return new URL(referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Elegant back control: uses in-site history when available, otherwise a parent fallback.
 */
export function BackNav({ fallbackHref, label = "Back", className }: Props) {
  const router = useRouter();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!hasInternalReferrer()) return;
    event.preventDefault();
    router.back();
  }

  return (
    <Link
      href={fallbackHref}
      onClick={onClick}
      className={cn(
        "mirori-back-nav group inline-flex items-center gap-2 rounded-full",
        "border border-white/55 bg-white/40 px-3.5 py-2 font-sans text-sm text-navy-text",
        "shadow-[0_8px_20px_rgba(16,38,75,0.06)] backdrop-blur-md",
        "transition-[transform,background-color,border-color] duration-200 ease-[var(--motion-ease)]",
        "hover:-translate-x-0.5 hover:border-turquoise/40 hover:bg-white/65",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
        "motion-reduce:transition-none motion-reduce:hover:translate-x-0",
        className,
      )}
      aria-label={label}
    >
      <span
        aria-hidden
        className="text-base leading-none transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
      >
        ←
      </span>
      <span>{label}</span>
    </Link>
  );
}
