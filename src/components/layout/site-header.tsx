"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { SiteLogo } from "@/components/brand/site-logo";
import { HeaderSocialLinks } from "@/components/layout/header-social-links";
import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/utils/cn";
import type { NavigationContent, SiteSettingsContent } from "@/types/content";

type SiteHeaderProps = {
  navigation?: NavigationContent | null;
  siteSettings?: SiteSettingsContent | null;
};

function normalizePath(path: string): string {
  if (!path) return "/";
  const trimmed = path.replace(/\/+$/, "");
  return trimmed || "/";
}

export function SiteHeader({ navigation, siteSettings }: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pathForOpen, setPathForOpen] = useState(pathname);
  const titleId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const items = (navigation?.primaryItems ?? []).filter((item) => item.visible !== false);
  const brand = siteSettings?.siteName?.trim() || "Mirori";
  const cta = navigation?.cta;
  const socialLinks = siteSettings?.socialLinks ?? [];
  const currentPath = normalizePath(pathname);

  // Close the drawer when the route changes (adjust state during render).
  if (pathname !== pathForOpen) {
    setPathForOpen(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menuButton = menuButtonRef.current;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      menuButton?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <header
      id="top"
      className="relative z-50 border-b border-subtle-border bg-white text-navy-text"
    >
      <div className="relative mx-auto flex h-[4.25rem] w-full max-w-[var(--width-wide)] items-center px-6 sm:h-[4.75rem] lg:px-10">
        <div className="absolute left-2 z-10 flex items-center sm:left-6 lg:left-10">
          <HeaderSocialLinks links={socialLinks} />
        </div>

        <Link
          href="/"
          aria-label={brand}
          className="absolute left-1/2 z-20 -translate-x-1/2 bg-white px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon sm:px-2"
        >
          <SiteLogo
            logo={siteSettings?.logo}
            variant="dark"
            priority
            className="w-auto max-sm:h-[1.85rem] sm:h-[2.45rem]"
          />
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="absolute right-6 z-10 inline-flex h-11 w-11 items-center justify-center rounded-md text-navy-text transition hover:bg-pale-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon lg:right-10"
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
        // inert keeps focus out of the closed drawer (boolean attribute).
        {...(!open ? { inert: true } : {})}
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
            <p id={titleId} className="m-0">
              <span className="sr-only">{brand}</span>
              <SiteLogo
                logo={siteSettings?.logo}
                variant="dark"
                className="h-[1.6rem] w-auto"
              />
            </p>
            <button
              ref={closeButtonRef}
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

          <nav className="mirori-scroll flex-1 overflow-y-auto px-6 py-6" aria-label="Primary">
            <ul className="space-y-1">
              {items.map((item) => {
                const children = (item.children ?? []).filter((child) => child.visible !== false);
                let itemPath = "/";
                try {
                  itemPath = normalizePath(new URL(item.href, "https://mirori.local").pathname);
                } catch {
                  itemPath = normalizePath(item.href);
                }
                const isActive =
                  itemPath === "/"
                    ? currentPath === "/"
                    : currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);
                return (
                  <li key={`${item.label}-${item.href}`}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-3 py-3 text-base font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                        isActive
                          ? "bg-pale-blue text-neon"
                          : "text-navy-text hover:bg-pale-blue hover:text-neon",
                      )}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                    {children.length > 0 ? (
                      <ul className="mb-2 ml-3 space-y-1 border-l border-subtle-border pl-3">
                        {children.map((child) => {
                          let childPath = "/";
                          try {
                            childPath = normalizePath(
                              new URL(child.href, "https://mirori.local").pathname,
                            );
                          } catch {
                            childPath = normalizePath(child.href);
                          }
                          const childActive =
                            currentPath === childPath ||
                            currentPath.startsWith(`${childPath}/`);
                          return (
                            <li key={`${child.label}-${child.href}`}>
                              <Link
                                href={child.href}
                                aria-current={childActive ? "page" : undefined}
                                className={cn(
                                  "block rounded-lg px-3 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                                  childActive
                                    ? "bg-pale-blue text-neon"
                                    : "text-secondary-text hover:bg-pale-blue hover:text-neon",
                                )}
                                onClick={() => setOpen(false)}
                              >
                                {child.label}
                              </Link>
                            </li>
                          );
                        })}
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
