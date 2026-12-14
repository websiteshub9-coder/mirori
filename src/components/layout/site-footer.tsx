import Link from "next/link";

import { CookiePreferencesButton } from "@/components/consent/cookie-preferences-button";
import { TrackedTelLink } from "@/components/contact/tracked-tel-link";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import type { FooterContent, SiteSettingsContent } from "@/types/content";

type SiteFooterProps = {
  footer?: FooterContent | null;
  siteSettings?: SiteSettingsContent | null;
};

export function SiteFooter({ footer, siteSettings }: SiteFooterProps) {
  const brand = siteSettings?.siteName?.trim() || "Mirori";
  const description =
    footer?.description?.trim() ||
    siteSettings?.businessDescription?.trim() ||
    "";
  const groups = footer?.navigationGroups ?? [];
  const legalLinks = footer?.legalLinks ?? [];
  const showContact = footer?.showContactDetails !== false;
  const showSocial = footer?.showSocialLinks !== false;
  const socialLinks = siteSettings?.socialLinks ?? [];
  const copyright = footer?.copyrightText?.trim() || "© Mirori. All rights reserved.";
  const contact = resolveContactLinks(siteSettings);
  const areas = siteSettings?.serviceAreas ?? [];

  return (
    <footer className="relative bg-footer-gradient text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-px h-10 overflow-hidden">
        <svg
          className="h-full w-full text-soft-white"
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="currentColor"
            d="M0,24 C240,40 480,0 720,12 C960,24 1200,40 1440,16 L1440,0 L0,0 Z"
          />
        </svg>
      </div>
      <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 pt-16 pb-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(3,minmax(0,1fr))] lg:gap-8 lg:px-10">
        <div>
          <p className="font-sans text-xl font-semibold tracking-[0.28em] uppercase">{brand}</p>
          {description ? (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/90">{description}</p>
          ) : null}
          {showSocial && socialLinks.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <li key={`${link.platform}-${link.url}`}>
                  <a
                    href={link.url}
                    className="inline-flex h-9 items-center rounded-full border border-white/30 px-3 text-xs tracking-wide uppercase transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label || link.platform}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {groups.map((group) => (
          <div key={group.title}>
            <p className="text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">
              {group.title}
            </p>
            <ul className="mt-4 space-y-2">
              {(group.links ?? []).map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <FooterLink href={link.href} external={link.linkType === "external" || link.openInNewTab}>
                    {link.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {showContact ? (
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">
              Get in Touch
            </p>
            <ul className="mt-4 space-y-3 text-sm text-white/95">
              {contact.email ? (
                <li>
                  <a
                    className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    href={`mailto:${contact.email}`}
                  >
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.phoneDisplay && contact.phoneTelHref ? (
                <li>
                  <TrackedTelLink
                    className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    href={contact.phoneTelHref}
                    location="footer"
                  >
                    {contact.phoneDisplay}
                  </TrackedTelLink>
                </li>
              ) : null}
              {areas.length > 0 ? <li>{areas.join(" · ")}</li> : null}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto flex w-full max-w-[var(--width-wide)] flex-col gap-3 px-6 py-5 text-sm text-white/85 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>{copyright.includes("©") ? copyright : `© ${brand}. ${copyright}`}</p>
          <ul className="flex flex-wrap gap-4">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <FooterLink href={link.href} external={link.linkType === "external"}>
                  {link.label}
                </FooterLink>
              </li>
            ))}
            <li>
              <CookiePreferencesButton className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean | null;
}) {
  const className =
    "hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (external || href.startsWith("http")) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
