import { resolveContactLinks } from "@/lib/contact/contact-links";
import type { SiteSettingsContent } from "@/types/content";

/** Published on the client's current website, mirori.co.uk (read on 24 December 2026). */
const PUBLISHED_EMAIL = "hello@mirori.co.uk";
const PUBLISHED_LOCATION = "London, United Kingdom";

export type PolicyDetails = {
  rows: Array<{ label: string; value: string; href?: string }>;
  enquiryRetention: string | null;
};

/** Facts about the business for both policies. A detail nobody has supplied is left out. */
export function resolvePolicyDetails(settings: SiteSettingsContent | null | undefined): PolicyDetails {
  const contact = resolveContactLinks(settings);
  const details = settings?.privacyDetails;
  const address = settings?.address;
  const lines = [address?.line1, address?.line2, address?.city, address?.region, address?.postalCode, address?.country]
    .map((line) => line?.trim())
    .filter(Boolean);
  const hasAddress = Boolean(address?.line1?.trim());
  const email = details?.email?.trim() || contact.email || PUBLISHED_EMAIL;

  const rows: Array<{ label: string; value?: string | null; href?: string | null }> = [
    { label: "Business", value: settings?.siteName?.trim() || "Mirori" },
    { label: "Legal name", value: settings?.legalName },
    { label: "Company number", value: details?.companyNumber },
    { label: "Data protection registration", value: details?.registrationNumber },
    { label: hasAddress ? "Address" : "Based in", value: hasAddress ? lines.join(", ") : PUBLISHED_LOCATION },
    { label: "Email", value: email, href: `mailto:${email}` },
    { label: "Telephone", value: contact.phoneDisplay, href: contact.phoneTelHref },
    { label: "Online", value: "Enquiry form", href: "/contact/" },
  ];
  return {
    rows: rows.flatMap(({ label, value, href }) =>
      value?.trim() ? [{ label, value: value.trim(), ...(href ? { href } : {}) }] : [],
    ),
    enquiryRetention: details?.enquiryRetention?.trim() || null,
  };
}
