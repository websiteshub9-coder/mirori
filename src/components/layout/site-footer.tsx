import Link from "next/link";
import { Suspense } from "react";

import { SiteLogo } from "@/components/brand/site-logo";
import { CookiePreferencesButton } from "@/components/consent/cookie-preferences-button";
import { TrackedTelLink } from "@/components/contact/tracked-tel-link";
import { TrackedWhatsAppLink } from "@/components/contact/tracked-whatsapp-link";
import { BrandSocialIcon } from "@/components/icons/brand-social-icon";
import { FooterCopyright } from "@/components/layout/footer-copyright";
import { Reveal } from "@/components/motion/reveal";
import { brandAssets } from "@/config/brand";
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
    "Premium event experiences, photography and equipment hire across the UK.";
  const tagline = siteSettings?.tagline?.trim() || null;
  const groups = (footer?.navigationGroups ?? []).filter((group) => group.links?.length);
  const legalLinks = footer?.legalLinks ?? [];
  const showContact = footer?.showContactDetails !== false;
  const showSocial = footer?.showSocialLinks !== false;
  const socialLinks = (siteSettings?.socialLinks ?? []).filter((link) => link.url?.trim());
  const contact = resolveContactLinks(siteSettings);
  const areas = siteSettings?.serviceAreas ?? [];

  return (
    <footer className="relative overflow-hidden bg-footer-gradient text-white">
      {/* Soft water-wave crest */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-14 overflow-hidden sm:h-16"
      >
        <svg
          className="mirori-footer-wave absolute inset-x-0 top-0 h-full w-[200%] text-soft-white"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            className="mirori-footer-wave-a"
            fill="currentColor"
            fillOpacity="0.92"
            d="M0,28 C180,52 360,4 540,28 C720,52 900,8 1080,30 C1260,52 1360,18 1440,26 L1440,0 L0,0 Z"
          />
          <path
            className="mirori-footer-wave-b"
            fill="currentColor"
            fillOpacity="0.55"
            d="M0,36 C200,58 380,12 560,34 C740,56 920,14 1100,36 C1280,58 1380,22 1440,34 L1440,0 L0,0 Z"
          />
          <path
            className="mirori-footer-wave-c"
            fill="currentColor"
            fillOpacity="0.28"
            d="M0,42 C220,62 400,18 580,40 C760,62 940,20 1120,42 C1300,64 1390,28 1440,40 L1440,0 L0,0 Z"
          />
        </svg>
      </div>

      {/* Compact watermark — restrained opacity, centred, never oversized */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center select-none px-[clamp(1rem,5vw,3.5rem)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative watermark */}
        <img
          src={brandAssets.wordmarkLight}
          alt=""
          className="h-auto w-[min(88vw,68rem)] max-w-full object-contain opacity-[0.075] sm:opacity-[0.07] lg:opacity-[0.065]"
        />
      </div>

      {/* Desktop: brand + 3 columns in one row (original compact size). Mobile: brand full-width, then 2-col nav. */}
      <Reveal className="relative z-[2] mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 pt-16 pb-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))] lg:gap-10 lg:px-10 lg:pt-20 lg:pb-14">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="inline-flex">
            <span className="sr-only">{brand}</span>
            <SiteLogo
              logo={footer?.logo ?? siteSettings?.logoAlt}
              variant="light"
              className="h-[1.35rem] w-auto sm:h-[1.55rem]"
            />
          </div>
          {tagline ? (
            <p className="mt-2 font-sans text-[0.65rem] font-semibold tracking-[0.22em] text-white/90 uppercase">
              {tagline}
            </p>
          ) : null}
          <p className="mt-5 max-w-sm font-sans text-sm leading-relaxed text-white/90">
            {description}
          </p>
          {showSocial && socialLinks.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Social media">
              {socialLinks.map((link) => (
                <li key={`${link.platform}-${link.url}`}>
                  <a
                    href={link.url}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 ring-1 ring-white/25 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label || link.platform}
                  >
                    <BrandSocialIcon
                      platform={link.platform}
                      className="h-[1.2rem] w-[1.2rem]"
                    />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {groups.map((group, index) => (
          <div key={group.title ?? index}>
            {group.title ? (
              <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-white uppercase">
                {group.title}
              </p>
            ) : null}
            <ul className="mt-5 space-y-2.5">
              {(group.links ?? []).map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <FooterLink
                    href={link.href}
                    external={link.linkType === "external" || link.openInNewTab}
                  >
                    {link.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {showContact ? (
          <div>
            <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-white uppercase">
              Get in Touch
            </p>
            <ul className="mt-5 space-y-3 font-sans text-sm text-white/90">
              {contact.email ? (
                <li>
                  <a
                    className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    href={`mailto:${contact.email}`}
                  >
                    {contact.email}
                  </a>
                </li>
              ) : null}
              {contact.phoneDisplay && contact.phoneTelHref ? (
                <li>
                  <TrackedTelLink
                    className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    href={contact.phoneTelHref}
                    location="footer"
                  >
                    {contact.phoneDisplay}
                  </TrackedTelLink>
                </li>
              ) : null}
              {contact.whatsappHref ? (
                <li>
                  <TrackedWhatsAppLink
                    href={contact.whatsappHref}
                    location="footer"
                    className="inline-flex items-center gap-1.5 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    WhatsApp
                    <span aria-hidden>↗</span>
                  </TrackedWhatsAppLink>
                </li>
              ) : null}
              {areas.length > 0 ? (
                <li className="text-white/80">{areas.join(" · ")}</li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </Reveal>

      <div className="relative z-[2] border-t border-white/20">
        <div className="mx-auto flex w-full max-w-[var(--width-wide)] flex-col gap-4 px-6 pt-5 pb-24 font-sans text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <Suspense fallback={<p>© MIRORI. All rights reserved.</p>}>
            <FooterCopyright text={footer?.copyrightText} brand={brand.toUpperCase()} />
          </Suspense>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <FooterLink href={link.href} external={link.linkType === "external"}>
                  {link.label}
                </FooterLink>
              </li>
            ))}
            <li>
              <CookiePreferencesButton
                label={siteSettings?.cookieConsent?.manageLabel?.trim() || undefined}
                className="hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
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
    "text-white/90 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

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
