import { stegaClean } from "next-sanity";

import { absoluteUrl, siteConfig } from "@/config/site";
import {
  loadPublicEquipment,
  loadPublicFaqs,
  loadPublicServiceAreas,
  loadPublicServices,
} from "@/lib/api/public-content";
import {
  serializePublicEquipment,
  serializePublicService,
  serializePublicServiceArea,
} from "@/lib/api/public-serializers";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import { faqAnswerText } from "@/lib/content/portable-text";
import { getSiteSettings } from "@/sanity/lib/content";

/** Adds the full public address, so callers do not have to know the site's domain. */
function withUrl<T extends { path: string }>(item: T) {
  const { path, ...rest } = item;
  return { ...rest, url: absoluteUrl(path) };
}

export async function publicServices() {
  return (await loadPublicServices()).map((item) => withUrl(serializePublicService(item)));
}

export async function publicEquipment() {
  return (await loadPublicEquipment()).map((item) => withUrl(serializePublicEquipment(item)));
}

export async function publicLocations() {
  return (await loadPublicServiceAreas()).map((item) => withUrl(serializePublicServiceArea(item)));
}

export async function publicFaqs() {
  return (await loadPublicFaqs()).map((faq) => ({
    id: faq._id,
    question: faq.question,
    answer: faqAnswerText(faq).trim() || null,
    category: faq.category ?? null,
    featured: Boolean(faq.featured),
  }));
}

/** Only details already shown on the website. Missing ones are null, never filled in. */
export async function publicBusiness() {
  const settings = stegaClean(await getSiteSettings({ preview: false }));
  const contact = resolveContactLinks(settings);
  const address = settings?.address;
  return {
    name: settings?.siteName?.trim() || siteConfig.name,
    legalName: settings?.legalName?.trim() || null,
    tagline: settings?.tagline?.trim() || null,
    description: settings?.businessDescription?.trim() || null,
    website: absoluteUrl("/"),
    enquiryUrl: absoluteUrl("/contact"),
    email: contact.email || null,
    telephone: contact.phoneDisplay || null,
    whatsapp: contact.whatsappHref || null,
    address: address
      ? {
          line1: address.line1 ?? null,
          city: address.city ?? null,
          region: address.region ?? null,
          postalCode: address.postalCode ?? null,
          country: address.country ?? null,
        }
      : null,
    openingHours: (settings?.openingHours ?? []).map((entry) => ({
      day: entry.day ?? null,
      closed: Boolean(entry.closed),
      opensAt: entry.opensAt ?? null,
      closesAt: entry.closesAt ?? null,
    })),
    serviceAreas: settings?.serviceAreas ?? [],
    socialLinks: (settings?.socialLinks ?? [])
      .filter((link) => link.url?.trim())
      .map((link) => ({ platform: link.platform ?? null, url: link.url!.trim() })),
  };
}
