"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Lightweight page-enter motion for App Router navigations.
 * CSS-driven so it respects prefers-reduced-motion without effect setState.
 */
export function PageEnter({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="mirori-page-enter flex min-h-0 flex-1 flex-col">
      {children}
    </div>
  );
}
