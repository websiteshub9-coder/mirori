import type { Metadata } from "next";
import { Suspense } from "react";

import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { WhatsAppFloat } from "@/components/contact/whatsapp-float";
import { BackToTopButton } from "@/components/layout/back-to-top";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { HashScroll } from "@/components/navigation/hash-scroll";
import { NavigationProgress } from "@/components/navigation/navigation-progress";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { resolveGaMeasurementId } from "@/lib/analytics";
import { Ga4ConsentLoader } from "@/lib/analytics/ga4";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import { loadSiteChrome } from "@/features/site-chrome/load-chrome";
import { resolveMediaRef } from "@/sanity/lib/media";

/**
 * Website chrome and pages read draftMode() + Sanity. Allow blocking until a
 * full Cache Components / Suspense migration of content loaders is complete.
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant
 */
export const instant = false;

/** Browser tab icon from Website settings; the built-in favicon is used when empty. */
export async function generateMetadata(): Promise<Metadata> {
  const icon = resolveMediaRef((await loadSiteChrome()).siteSettings?.favicon);
  return icon ? { icons: { icon: icon.url } } : {};
}

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const chrome = await loadSiteChrome();
  const contact = resolveContactLinks(chrome.siteSettings);
  // Without the banner nobody can agree or change their mind, so analytics stays off as well.
  const cookieBannerEnabled = chrome.siteSettings?.cookieConsent?.enabled !== false;

  return (
    <>
      <SiteJsonLd siteSettings={chrome.siteSettings} />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <HashScroll />
      <SiteHeader navigation={chrome.navigation} siteSettings={chrome.siteSettings} />
      {/* At least one screen tall, so the footer never jumps when the page replaces its loader. */}
      <div className="min-h-screen flex-1">{children}</div>
      <SiteFooter footer={chrome.footer} siteSettings={chrome.siteSettings} />
      <BackToTopButton />
      {contact.whatsappHref ? (
        <WhatsAppFloat
          href={contact.whatsappHref}
          popup={chrome.siteSettings?.whatsappPopup}
          waitForConsent={cookieBannerEnabled}
        />
      ) : null}
      <CookieConsentBanner copy={chrome.siteSettings?.cookieConsent} />
      <Ga4ConsentLoader measurementId={cookieBannerEnabled ? resolveGaMeasurementId() : null} />
    </>
  );
}
