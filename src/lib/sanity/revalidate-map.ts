import { contentTags } from "@/sanity/queries";
import { proposedRoutes } from "@/config/routes";
import { equipmentPathFromSlug, servicePathFromSlug } from "@/lib/content/service-paths";
import { legalPathFromSlug } from "@/features/legal/legal-paths";
import { locationPathFromSlug } from "@/features/locations/lib/location-slugs";

export type RevalidationPlan = {
  tags: string[];
  paths: string[];
};

/**
 * Every cached query that shows a document type, including pages that embed it through a
 * reference (a review on the homepage, a photo on a location page). A test checks this
 * against the schema, so a new reference field cannot be forgotten here.
 */
const TYPE_TAG_MAP: Record<string, string[]> = {
  siteSettings: [contentTags.siteSettings],
  navigation: [contentTags.navigation],
  footer: [contentTags.footer],
  homepage: [contentTags.homepage],
  service: [
    contentTags.services,
    contentTags.homepage,
    contentTags.gallery,
    contentTags.galleryCategories,
    contentTags.equipment,
    contentTags.testimonials,
    contentTags.faqs,
    contentTags.about,
    contentTags.locations,
    contentTags.blog,
    contentTags.offers,
  ],
  equipmentItem: [contentTags.equipment, contentTags.homepage, contentTags.services],
  equipmentCategory: [
    contentTags.equipmentCategories,
    contentTags.equipment,
    contentTags.homepage,
    contentTags.services,
  ],
  equipmentCataloguePage: [contentTags.equipmentCataloguePage],
  galleryItem: [
    contentTags.gallery,
    contentTags.galleryPage,
    contentTags.homepage,
    contentTags.services,
    contentTags.about,
    contentTags.locations,
  ],
  galleryCategory: [
    contentTags.galleryCategories,
    contentTags.gallery,
    contentTags.homepage,
    contentTags.services,
    contentTags.locations,
  ],
  galleryPage: [contentTags.galleryPage],
  testimonial: [contentTags.testimonials, contentTags.homepage, contentTags.services],
  faq: [contentTags.faqs, contentTags.homepage, contentTags.services, contentTags.locations],
  aboutPage: [contentTags.about],
  contactPage: [contentTags.contact],
  reviewsPage: [contentTags.reviewsPage],
  faqPage: [contentTags.faqPage],
  blogIndexPage: [contentTags.blogIndexPage],
  blogPost: [contentTags.blog],
  blogCategory: [contentTags.blog],
  locationPage: [contentTags.locations],
  legalPage: [contentTags.legal],
  offer: [contentTags.offers],
};

/** Content types the website shows. Uploads and system documents are not in the list. */
export function isWebsiteContentType(type: string | undefined): type is string {
  return Boolean(type && Object.hasOwn(TYPE_TAG_MAP, type));
}

const TYPE_PATH_MAP: Record<string, string[]> = {
  homepage: [proposedRoutes.home],
  aboutPage: [proposedRoutes.about],
  contactPage: [proposedRoutes.contact],
  reviewsPage: [proposedRoutes.reviews],
  faqPage: [proposedRoutes.faq],
  galleryPage: [proposedRoutes.gallery],
  service: [proposedRoutes.home, proposedRoutes.gallery],
  galleryItem: [proposedRoutes.gallery, proposedRoutes.home],
  galleryCategory: [proposedRoutes.gallery, proposedRoutes.home],
  equipmentCataloguePage: [proposedRoutes.equipment],
  blogIndexPage: [proposedRoutes.blog],
  offer: [proposedRoutes.offers],
  siteSettings: [proposedRoutes.home],
  navigation: [proposedRoutes.home],
  footer: [proposedRoutes.home],
};

export function planRevalidation(input: {
  _type?: string;
  slug?: string | { current?: string };
}): RevalidationPlan {
  const type = input._type?.trim();
  const slug =
    typeof input.slug === "string"
      ? input.slug
      : input.slug?.current?.trim() || undefined;

  if (!type) {
    return {
      tags: Object.values(contentTags),
      paths: [proposedRoutes.home],
    };
  }

  const tags = [...(TYPE_TAG_MAP[type] ?? [])];
  const paths = [...(TYPE_PATH_MAP[type] ?? [])];

  if (type === "service" && slug) {
    tags.push(`service:${slug}`);
    paths.push(servicePathFromSlug(slug));
  }
  if (type === "equipmentItem" && slug) {
    tags.push(`equipment:${slug}`);
    paths.push(equipmentPathFromSlug(slug));
  }
  if (type === "blogPost" && slug) {
    tags.push(`blog:${slug}`);
    paths.push(`/blog/${slug}/`);
  }
  if (type === "locationPage" && slug) {
    tags.push(`location:${slug}`);
    paths.push(locationPathFromSlug(slug));
  }
  if (type === "legalPage" && slug) {
    paths.push(legalPathFromSlug(slug));
  }

  if (tags.length === 0) {
    tags.push(...Object.values(contentTags));
  }

  return { tags: [...new Set(tags)], paths: [...new Set(paths)] };
}
