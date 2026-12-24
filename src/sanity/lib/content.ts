import { draftMode } from "next/headers";

import { sanityFetch } from "@/sanity/client";
import {
  aboutPageQuery,
  blogCategoriesQuery,
  blogIndexPageQuery,
  blogPostBySlugQuery,
  blogPostsQuery,
  contactPageQuery,
  contentTags,
  currentOffersQuery,
  equipmentByCategoryQuery,
  equipmentBySlugQuery,
  equipmentCataloguePageQuery,
  equipmentCategoriesQuery,
  equipmentQuery,
  faqPageQuery,
  faqsQuery,
  featuredEquipmentQuery,
  featuredFaqsQuery,
  featuredGalleryItemsQuery,
  featuredTestimonialsQuery,
  footerQuery,
  galleryCategoriesQuery,
  galleryItemsByCategoryQuery,
  galleryItemsByServiceQuery,
  galleryItemsQuery,
  galleryPageQuery,
  homepageQuery,
  legalPageBySlugQuery,
  legalPagesQuery,
  locationBySlugQuery,
  locationPagesQuery,
  navigationQuery,
  reviewsPageQuery,
  serviceBySlugQuery,
  servicesQuery,
  siteSettingsQuery,
  testimonialsQuery,
} from "@/sanity/queries";
import type {
  AboutPageContent,
  BlogCategoryContent,
  BlogPostCardContent,
  BlogPostDetailContent,
  ContactPageContent,
  EquipmentCardContent,
  EquipmentCataloguePageContent,
  EquipmentCategorySummary,
  EquipmentDetailContent,
  FaqContent,
  FooterContent,
  GalleryCategorySummary,
  GalleryItemContent,
  GalleryPageContent,
  HomepageContent,
  LegalPageContent,
  LocationPageContent,
  NavigationContent,
  OfferContent,
  ServiceCardContent,
  ServiceDetailContent,
  SimpleListingPageContent,
  SiteSettingsContent,
  TestimonialContent,
} from "@/types/content";

export type ContentFetchMode = {
  preview?: boolean;
};

async function resolvePreview(explicit?: boolean): Promise<boolean> {
  if (typeof explicit === "boolean") return explicit;
  try {
    const draft = await draftMode();
    return draft.isEnabled;
  } catch {
    // draftMode() is only available in a request context
    return false;
  }
}

/** Site settings singleton. Returns null when Sanity is unconfigured or empty. */
export async function getSiteSettings(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<SiteSettingsContent>({
    query: siteSettingsQuery,
    preview,
    tags: [contentTags.siteSettings],
  });
}

export async function getNavigation(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<NavigationContent>({
    query: navigationQuery,
    preview,
    tags: [contentTags.navigation],
  });
}

export async function getFooter(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<FooterContent>({
    query: footerQuery,
    preview,
    tags: [contentTags.footer],
  });
}

export async function getHomepage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<HomepageContent>({
    query: homepageQuery,
    preview,
    tags: [contentTags.homepage],
  });
}

export async function getServices(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<ServiceCardContent[]>({
    query: servicesQuery,
    preview,
    tags: [contentTags.services],
  });
}

export async function getServiceBySlug(slug: string, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<ServiceDetailContent>({
    query: serviceBySlugQuery,
    params: { slug },
    preview,
    tags: [contentTags.services, `service:${slug}`],
  });
}

export async function getEquipment(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentCardContent[]>({
    query: equipmentQuery,
    preview,
    tags: [contentTags.equipment],
  });
}

export async function getEquipmentBySlug(slug: string, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentDetailContent>({
    query: equipmentBySlugQuery,
    params: { slug },
    preview,
    tags: [contentTags.equipment, `equipment:${slug}`, contentTags.services],
  });
}

export async function getFeaturedEquipment(limit = 8, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentCardContent[]>({
    query: featuredEquipmentQuery,
    params: { limit },
    preview,
    tags: [contentTags.equipment],
  });
}

export async function getEquipmentCategories(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentCategorySummary[]>({
    query: equipmentCategoriesQuery,
    preview,
    tags: [contentTags.equipmentCategories],
  });
}

export async function getEquipmentByCategory(
  categorySlug: string,
  options: ContentFetchMode = {},
) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentCardContent[]>({
    query: equipmentByCategoryQuery,
    params: { categorySlug },
    preview,
    tags: [contentTags.equipment, contentTags.equipmentCategories],
  });
}

export async function getEquipmentCataloguePage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<EquipmentCataloguePageContent>({
    query: equipmentCataloguePageQuery,
    preview,
    tags: [contentTags.equipmentCataloguePage],
  });
}

export async function getGalleryItems(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryItemContent[]>({
    query: galleryItemsQuery,
    preview,
    tags: [contentTags.gallery],
  });
}

export async function getFeaturedGalleryItems(
  limit = 6,
  options: ContentFetchMode = {},
) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryItemContent[]>({
    query: featuredGalleryItemsQuery,
    params: { limit },
    preview,
    tags: [contentTags.gallery],
  });
}

export async function getGalleryCategories(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryCategorySummary[]>({
    query: galleryCategoriesQuery,
    preview,
    tags: [contentTags.galleryCategories],
  });
}

export async function getGalleryItemsByCategory(
  categorySlug: string,
  options: ContentFetchMode = {},
) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryItemContent[]>({
    query: galleryItemsByCategoryQuery,
    params: { categorySlug },
    preview,
    tags: [contentTags.gallery, contentTags.galleryCategories],
  });
}

export async function getGalleryItemsByService(
  serviceSlug: string,
  options: ContentFetchMode = {},
) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryItemContent[]>({
    query: galleryItemsByServiceQuery,
    params: { serviceSlug },
    preview,
    tags: [contentTags.gallery, contentTags.services],
  });
}

export async function getGalleryPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<GalleryPageContent>({
    query: galleryPageQuery,
    preview,
    tags: [contentTags.galleryPage, contentTags.gallery],
  });
}

export async function getTestimonials(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<TestimonialContent[]>({
    query: testimonialsQuery,
    preview,
    tags: [contentTags.testimonials],
  });
}

export async function getFeaturedTestimonials(
  limit = 3,
  options: ContentFetchMode = {},
) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<TestimonialContent[]>({
    query: featuredTestimonialsQuery,
    params: { limit },
    preview,
    tags: [contentTags.testimonials],
  });
}

export async function getFaqs(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<FaqContent[]>({
    query: faqsQuery,
    preview,
    tags: [contentTags.faqs],
  });
}

export async function getFeaturedFaqs(limit = 5, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<FaqContent[]>({
    query: featuredFaqsQuery,
    params: { limit },
    preview,
    tags: [contentTags.faqs],
  });
}

export async function getAboutPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<AboutPageContent>({
    query: aboutPageQuery,
    preview,
    tags: [contentTags.about, contentTags.services, contentTags.gallery],
  });
}

export async function getContactPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<ContactPageContent>({
    query: contactPageQuery,
    preview,
    tags: [contentTags.contact],
  });
}

export async function getReviewsPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<SimpleListingPageContent>({
    query: reviewsPageQuery,
    preview,
    tags: [contentTags.reviewsPage],
  });
}

export async function getFaqPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<SimpleListingPageContent>({
    query: faqPageQuery,
    preview,
    tags: [contentTags.faqPage],
  });
}

export async function getBlogIndexPage(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<SimpleListingPageContent>({
    query: blogIndexPageQuery,
    preview,
    tags: [contentTags.blogIndexPage],
  });
}

export async function getLocationPages(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<LocationPageContent[]>({
    query: locationPagesQuery,
    preview,
    tags: [contentTags.locations],
  });
}

export async function getLocationBySlug(slug: string, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<LocationPageContent>({
    query: locationBySlugQuery,
    params: { slug },
    preview,
    tags: [contentTags.locations, `location:${slug}`],
  });
}

export async function getBlogPosts(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<BlogPostCardContent[]>({
    query: blogPostsQuery,
    preview,
    tags: [contentTags.blog],
  });
}

export async function getBlogPostBySlug(slug: string, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<BlogPostDetailContent>({
    query: blogPostBySlugQuery,
    params: { slug },
    preview,
    tags: [contentTags.blog, `blog:${slug}`],
  });
}

export async function getBlogCategories(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<BlogCategoryContent[]>({
    query: blogCategoriesQuery,
    preview,
    tags: [contentTags.blog],
  });
}

/** Published offers that are running today. */
export async function getCurrentOffers(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<OfferContent[]>({
    query: currentOffersQuery,
    preview,
    tags: [contentTags.offers],
  });
}

export async function getLegalPages(options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<LegalPageContent[]>({
    query: legalPagesQuery,
    preview,
    tags: [contentTags.legal],
  });
}

export async function getLegalPageBySlug(slug: string, options: ContentFetchMode = {}) {
  const preview = await resolvePreview(options.preview);
  return sanityFetch<LegalPageContent>({
    query: legalPageBySlugQuery,
    params: { slug },
    preview,
    tags: [contentTags.legal, `legal:${slug}`],
  });
}
