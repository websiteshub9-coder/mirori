import { Suspense } from "react";

import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { WhatsAppFloat } from "@/components/contact/whatsapp-float";
import { BackToTopButton } from "@/components/layout/back-to-top";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { HashScroll } from "@/components/navigation/hash-scroll";
import { NavigationProgress } from "@/components/navigation/navigation-progress";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { Ga4ConsentLoader } from "@/lib/analytics/ga4";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import { loadSiteChrome } from "@/features/site-chrome/load-chrome";

/**
 * Website chrome and pages read draftMode() + Sanity. Allow blocking until a
 * full Cache Components / Suspense migration of content loaders is complete.
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant
 */
export const instant = false;

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const chrome = await loadSiteChrome();
  const contact = resolveContactLinks(chrome.siteSettings);

  return (
    <>
      <SiteJsonLd siteSettings={chrome.siteSettings} />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <HashScroll />
      <SiteHeader navigation={chrome.navigation} siteSettings={chrome.siteSettings} />
      <div className="flex-1">{children}</div>
      <SiteFooter footer={chrome.footer} siteSettings={chrome.siteSettings} />
      <BackToTopButton />
      {contact.whatsappHref ? (
        <WhatsAppFloat href={contact.whatsappHref} />
      ) : null}
      <CookieConsentBanner copy={chrome.siteSettings?.cookieConsent} />
      <Suspense fallback={null}>
        <Ga4ConsentLoader />
      </Suspense>
    </>
  );
}
