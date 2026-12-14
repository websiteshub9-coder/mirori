"use client";

import Link from "next/link";
import { useEffect, useId, useState, type HTMLAttributes } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/utils/cn";
import type { NavigationContent, SiteSettingsContent } from "@/types/content";

type SiteHeaderProps = {
  navigation?: NavigationContent | null;
  siteSettings?: SiteSettingsContent | null;
};

type InertableDivProps = HTMLAttributes<HTMLDivElement> & { inert?: boolean };

export function SiteHeader({ navigation, siteSettings }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const items = (navigation?.primaryItems ?? []).filter((item) => item.visible !== false);
  const brand = siteSettings?.siteName?.trim() || "Mirori";
  const cta = navigation?.cta;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="relative z-50 border-b border-subtle-border bg-white text-navy-text">
      <div className="relative mx-auto flex h-[4.25rem] w-full max-w-[var(--width-wide)] items-center px-6 sm:h-[4.75rem] lg:px-10">
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 font-sans text-[1.05rem] font-semibold tracking-[0.34em] text-navy-text uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon sm:text-lg"
        >
          {brand}
        </Link>

        <button
          type="button"
          className="absolute right-6 inline-flex h-11 w-11 items-center justify-center rounded-md text-navy-text transition hover:bg-pale-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon lg:right-10"
          aria-expanded={open}
          aria-controls="site-nav-drawer"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span className="sr-only">Open menu</span>
          <span aria-hidden className="flex flex-col gap-1.5">
            <span className="block h-0.5 w-5 rounded-full bg-navy-text" />
            <span className="block h-0.5 w-5 rounded-full bg-navy-text" />
            <span className="block h-0.5 w-5 rounded-full bg-navy-text" />
          </span>
        </button>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-[60] transition",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
        {...({ inert: !open || undefined } as InertableDivProps)}
      >
        <button
          type="button"
          className={cn(
            "absolute inset-0 bg-navy-text/40 transition-opacity duration-300 motion-reduce:transition-none",
            open ? "opacity-100" : "opacity-0",
          )}
          aria-label="Close menu overlay"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
        />

        <div
          id="site-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={cn(
            "absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-white shadow-[var(--shadow-elevated)] transition-transform duration-300 ease-out motion-reduce:transition-none",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-subtle-border px-6 py-5">
            <p id={titleId} className="font-sans text-sm font-semibold tracking-[0.28em] text-navy-text uppercase">
              {brand}
            </p>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-navy-text transition hover:bg-pale-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              onClick={() => setOpen(false)}
            >
              <span className="sr-only">Close menu</span>
              <span aria-hidden className="text-2xl leading-none">
                ×
              </span>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-6 py-6" aria-label="Primary">
            <ul className="space-y-1">
              {items.map((item) => {
                const children = (item.children ?? []).filter((child) => child.visible !== false);
                return (
                  <li key={`${item.label}-${item.href}`}>
                    <Link
                      href={item.href}
                      className="block rounded-lg px-3 py-3 text-base font-medium text-navy-text transition hover:bg-pale-blue hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                    {children.length > 0 ? (
                      <ul className="mb-2 ml-3 space-y-1 border-l border-subtle-border pl-3">
                        {children.map((child) => (
                          <li key={`${child.label}-${child.href}`}>
                            <Link
                              href={child.href}
                              className="block rounded-lg px-3 py-2 text-sm text-secondary-text transition hover:bg-pale-blue hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                              onClick={() => setOpen(false)}
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>

          {cta ? (
            <div className="border-t border-subtle-border px-6 py-5">
              <ButtonLink cta={cta} className="w-full" onClick={() => setOpen(false)} />
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
