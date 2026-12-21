import { stegaClean } from "next-sanity";

import { proposedRoutes } from "@/config/routes";
import { getSiteUrl, siteConfig } from "@/config/site";
import { cleanText, usableCta } from "@/lib/content/cta";
import { splitHeadingAccent } from "@/lib/content/heading-accent";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { resolveMediaRef } from "@/sanity/lib/media";
import type {
  AboutPageContent,
  CtaContent,
  GalleryItemContent,
  MediaRefContent,
  ServiceCardContent,
  StepItemContent,
  TeamMemberContent,
  ValueItemContent,
} from "@/types/content";

export const ABOUT_DEFAULT_CTA: CtaContent = {
  label: "Get a Quote",
  href: proposedRoutes.contact,
  style: "primary",
};

function isImage(media: MediaRefContent | null | undefined): media is MediaRefContent {
  const resolved = media ? resolveMediaRef(media) : null;
  return Boolean(resolved && resolved.mediaType !== "video");
}

export function resolveAboutHero(page: AboutPageContent) {
  const heading = cleanText(page.heading) ?? cleanText(page.title) ?? "About Mirori";
  return {
    eyebrow: cleanText(page.eyebrow),
    heading,
    headingAccent: splitHeadingAccent(heading, page.headingAccent),
    description: cleanText(page.intro),
    primaryCta: usableCta(page.cta) ?? ABOUT_DEFAULT_CTA,
    secondaryCta: usableCta(page.secondaryCta),
    media: isImage(page.heroMedia) ? page.heroMedia : null,
  };
}

export function resolveAboutStory(page: AboutPageContent) {
  const heading = cleanText(page.storyHeading);
  const hasBody = portableTextToParagraphs(page.brandStory).length > 0;
  const statement = cleanText(page.highlightedStatement);
  if (!heading && !hasBody && !statement) return null;
  return {
    eyebrow: cleanText(page.storyEyebrow),
    heading: heading ?? "Our story",
    body: hasBody ? page.brandStory : null,
    statement,
    media: isImage(page.storyMedia) ? page.storyMedia : null,
  };
}

export function resolveMissionVision(page: AboutPageContent): Array<{ key: string; label: string; text: string }> {
  const cards = [
    { key: "mission", label: cleanText(page.missionHeading) ?? "Mission", text: cleanText(page.mission) },
    { key: "vision", label: cleanText(page.visionHeading) ?? "Vision", text: cleanText(page.vision) },
  ];
  return cards.filter((card): card is { key: string; label: string; text: string } => Boolean(card.text));
}

export function resolveAboutValues(
  page: AboutPageContent,
): { heading: string; description: string | null; items: ValueItemContent[] } | null {
  const items = (page.values ?? []).filter((value) => cleanText(value?.title));
  if (items.length === 0) return null;
  return {
    heading: cleanText(page.valuesHeading) ?? "What we value",
    description: cleanText(page.valuesDescription),
    items,
  };
}

export function resolveAboutApproach(
  page: AboutPageContent,
): { heading: string; description: string | null; steps: StepItemContent[] } | null {
  const steps = (page.approachSteps ?? []).filter((step) => cleanText(step?.title));
  if (steps.length === 0) return null;
  return {
    heading: cleanText(page.approachHeading) ?? "Our approach",
    description: cleanText(page.approachDescription),
    steps,
  };
}

/** Team only renders when real members are published. */
export function resolveAboutTeam(page: AboutPageContent): { heading: string; members: TeamMemberContent[] } | null {
  const members = (page.teamMembers ?? []).filter((member) => cleanText(member?.name));
  if (members.length === 0) return null;
  return { heading: cleanText(page.teamHeading) ?? "Meet the team", members };
}

export function resolveAboutServices(
  page: AboutPageContent,
): { heading: string; description: string | null; services: ServiceCardContent[] } | null {
  const services = (page.featuredServices ?? [])
    .filter((service): service is ServiceCardContent => Boolean(service?.slug))
    .map((service) => ({ ...service, slug: stegaClean(service.slug) }));
  if (services.length === 0) return null;
  return {
    heading: cleanText(page.servicesHeading) ?? "Our experiences",
    description: cleanText(page.servicesDescription),
    services,
  };
}

export type AboutGalleryTile = { item: GalleryItemContent; image: MediaRefContent };

/** Approved gallery items with a displayable image (video items use their poster). */
export function resolveAboutGallery(
  page: AboutPageContent,
): { heading: string; description: string | null; tiles: AboutGalleryTile[] } | null {
  const tiles: AboutGalleryTile[] = [];
  for (const item of page.featuredGallery ?? []) {
    if (!item) continue;
    const image = isImage(item.media) ? item.media : isImage(item.posterImage) ? item.posterImage : null;
    if (image) tiles.push({ item, image });
  }
  if (tiles.length === 0) return null;
  return {
    heading: cleanText(page.galleryHeading) ?? "From the gallery",
    description: cleanText(page.galleryDescription),
    tiles,
  };
}

export function resolveAboutClosing(page: AboutPageContent) {
  const heading = cleanText(page.closingHeading);
  const cta = usableCta(page.closingCta);
  if (!heading && !cta) return null;
  return {
    heading: heading ?? "Plan your celebration with Mirori",
    description: cleanText(page.closingDescription),
    cta: cta ?? usableCta(page.cta) ?? ABOUT_DEFAULT_CTA,
    secondaryCta: usableCta(page.closingSecondaryCta),
  };
}

/** AboutPage + BreadcrumbList. The site-wide Organization schema lives in the layout, so it is only referenced here. */
export function buildAboutJsonLd(page: AboutPageContent) {
  const siteUrl = getSiteUrl();
  const url = new URL(proposedRoutes.about, siteUrl).toString();
  const hero = resolveAboutHero(page);
  const image = page.seo?.ogImage?.publicUrl || (hero.media ? resolveMediaRef(hero.media)?.url : null);

  const aboutPage: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: stegaClean(hero.heading),
    url,
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteUrl },
    about: { "@type": "Organization", name: siteConfig.name, url: siteUrl },
  };
  const description = stegaClean(cleanText(page.seo?.metaDescription) ?? hero.description);
  if (description) aboutPage.description = description;
  if (image) aboutPage.primaryImageOfPage = { "@type": "ImageObject", url: image };

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", siteUrl).toString() },
      { "@type": "ListItem", position: 2, name: "About", item: url },
    ],
  };

  return [aboutPage, breadcrumbs];
}
