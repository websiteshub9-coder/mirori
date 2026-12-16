import { contentTags } from "@/sanity/queries";
import { proposedRoutes } from "@/config/routes";
import { equipmentPathFromSlug, servicePathFromSlug } from "@/lib/content/service-paths";
import { locationPathFromSlug } from "@/features/locations/lib/location-slugs";

export type RevalidationPlan = {
  tags: string[];
  paths: string[];
};

const TYPE_TAG_MAP: Record<string, string[]> = {
  siteSettings: [contentTags.siteSettings],
  navigation: [contentTags.navigation],
  footer: [contentTags.footer],
  homepage: [contentTags.homepage],
  // Homepage panels, orbit nodes and gallery cards embed service data.
  service: [contentTags.services, contentTags.homepage, contentTags.gallery],
  equipmentItem: [contentTags.equipment],
  equipmentCategory: [contentTags.equipmentCategories, contentTags.equipment],
  equipmentCataloguePage: [contentTags.equipmentCataloguePage, contentTags.equipment],
  galleryItem: [contentTags.gallery, contentTags.homepage],
  galleryCategory: [contentTags.galleryCategories, contentTags.gallery, contentTags.homepage],
  galleryPage: [contentTags.galleryPage, contentTags.gallery],
  testimonial: [contentTags.testimonials],
  faq: [contentTags.faqs],
  aboutPage: [contentTags.about],
  contactPage: [contentTags.contact],
  reviewsPage: [contentTags.reviewsPage, contentTags.testimonials],
  faqPage: [contentTags.faqPage, contentTags.faqs],
  blogIndexPage: [contentTags.blogIndexPage, contentTags.blog],
  blogPost: [contentTags.blog],
  blogCategory: [contentTags.blog],
  locationPage: [contentTags.locations],
  legalPage: [contentTags.legal],
};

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
    paths.push(`/${slug}/`);
  }

  if (tags.length === 0) {
    tags.push(...Object.values(contentTags));
  }

  return { tags: [...new Set(tags)], paths: [...new Set(paths)] };
}
