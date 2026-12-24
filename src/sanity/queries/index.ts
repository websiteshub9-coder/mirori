import { defineQuery } from "next-sanity";

import {
  ctaFields,
  defaultSocialImageFields,
  equipmentCardFields,
  equipmentCategoryFields,
  faqCardFields,
  featureItemFields,
  galleryCategoryFields,
  galleryItemCardFields,
  linkFields,
  mediaRefFields,
  orbitNodeFields,
  pricingFields,
  seoFields,
  serviceCardFields,
  specificationItemFields,
  stepItemFields,
  testimonialCardFields,
} from "./fragments";

/**
 * GROQ query registry — centralized content access.
 * Pages and API routes should import from here; do not embed GROQ in UI components.
 */

const sectionProjection = /* groq */ `
  _type,
  _key,
  visible,
  heading,
  description,
  cta{${ctaFields}},
  eyebrow,
  formIntro,
  formEyebrow,
  supportingText,
  media{${mediaRefFields}},
  polaroids[]{
    _key,
    slot,
    caption,
    media{${mediaRefFields}}
  },
  trustItems[]{${featureItemFields}},
  secondaryCta{${ctaFields}},
  maxItems,
  enableAutoRotation,
  services[]->{${serviceCardFields}},
  items[]{
    _type == "featureItem" => {_key, ${featureItemFields}},
    _type == "reference" => @->{
      _id,
      _type,
      title,
      "slug": slug.current,
      shortDescription,
      summary,
      description,
      altText,
      caption,
      eventType,
      locationLabel,
      featured,
      sortOrder,
      approvalStatus,
      category->{${equipmentCategoryFields}},
      categoryKey,
      availability,
      pricing{${pricingFields}},
      media{${mediaRefFields}},
      mainImage{${mediaRefFields}},
      heroMedia{${mediaRefFields}}
    }
  },
  testimonials[]->{${testimonialCardFields}},
  steps[]{_key, ${stepItemFields}},
  faqs[]->{${faqCardFields}},
  body,
  centreLabel,
  animationPreset,
  nodes[]{${orbitNodeFields}}
`;
export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
  siteName,
  legalName,
  tagline,
  businessDescription,
  logo{${mediaRefFields}},
  logoAlt{${mediaRefFields}},
  favicon{${mediaRefFields}},
  contactEmail,
  contactPhone,
  whatsappNumber,
  whatsappUrl,
  whatsappDefaultMessage,
  whatsappPopup{ enabled, title, message, buttonLabel },
  address,
  privacyDetails{ email, companyNumber, registrationNumber, enquiryRetention },
  openingHours[]{ day, closed, opensAt, closesAt, note },
  serviceAreas,
  socialLinks[]{ platform, label, url },
  defaultSeo{${seoFields}},
  ${defaultSocialImageFields},
  analytics,
  cookieConsent{
    enabled,
    title,
    message,
    acceptLabel,
    declineLabel,
    manageLabel,
    policyLink{${linkFields}},
    privacyLinkLabel,
    preferencesTitle,
    necessaryDescription,
    analyticsDescription,
    marketingDescription,
    saveLabel
  },
  globalCta{${ctaFields}}
}`);

export const navigationQuery = defineQuery(`*[_type == "navigation" && _id == "navigation"][0]{
  title,
  primaryItems[]{
    label,
    href,
    visible,
    openInNewTab,
    children[]{ label, href, visible }
  },
  cta{${ctaFields}}
}`);

export const footerQuery = defineQuery(`*[_type == "footer" && _id == "footer"][0]{
  title,
  description,
  logo{${mediaRefFields}},
  navigationGroups[]{
    title,
    links[]{${linkFields}}
  },
  showContactDetails,
  showSocialLinks,
  legalLinks[]{${linkFields}},
  copyrightText
}`);

export const homepageQuery = defineQuery(`*[_type == "homepage" && _id == "homepage"][0]{
  title,
  seo{${seoFields}},
  sections[]{${sectionProjection}}
}`);

export const servicesQuery = defineQuery(`*[_type == "service"] | order(sortOrder asc, title asc){
  ${serviceCardFields}
}`);

export const serviceBySlugQuery = defineQuery(`*[_type == "service" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  eyebrow,
  shortDescription,
  summary,
  description,
  pricing{${pricingFields}},
  startingPriceLabel,
  heroMedia{${mediaRefFields}},
  gallery[]{
    _type == "mediaRef" => {_key, _type, ${mediaRefFields}},
    _type == "reference" => @->{${galleryItemCardFields}}
  },
  features[]{_key, ${featureItemFields}},
  benefits[]{_key, ${featureItemFields}},
  howItWorks[]{_key, ${stepItemFields}},
  eventTypes[]{_key, ${featureItemFields}},
  faqs[]->{${faqCardFields}},
  testimonials[]->{${testimonialCardFields}},
  relatedEquipment[]->{${equipmentCardFields}},
  cta{${ctaFields}},
  secondaryCta{${ctaFields}},
  enquiryHeading,
  enquiryDescription,
  pageLayout,
  heroHeading,
  heroDescription,
  heroMobileMedia{${mediaRefFields}},
  benefitsHeading,
  introHeading,
  introHeadingAccent,
  introSubheading,
  introMedia{${mediaRefFields}},
  howItWorksHeading,
  breadcrumbLabel,
  heroHeadingAccent,
  galleryHeading,
  galleryDescription,
  galleryCta{${ctaFields}},
  enquiryCta{${ctaFields}},
  equipmentHeading,
  equipmentDescription,
  equipmentCta{${ctaFields}},
  relatedHeading,
  relatedServices[]->{${serviceCardFields}},
  "relatedGallery": *[_type == "galleryItem" && approvalStatus == "approved" && relatedService._ref == ^._id] | order(sortOrder asc, _createdAt asc)[0...6]{${galleryItemCardFields}},
  featured,
  sortOrder,
  seo{${seoFields}}
}`);

export const serviceSlugsQuery = defineQuery(`*[_type == "service" && defined(slug.current)]{
  "slug": slug.current
}`);

/** Published catalogue items (excludes unavailable). Draft isolation is handled by the Sanity perspective. */
export const equipmentQuery = defineQuery(`*[_type == "equipmentItem" && availability != "unavailable"] | order(sortOrder asc, title asc){
  ${equipmentCardFields}
}`);

export const equipmentBySlugQuery = defineQuery(`*[_type == "equipmentItem" && slug.current == $slug && availability != "unavailable"][0]{
  ${equipmentCardFields},
  description,
  features[]{_key, ${featureItemFields}},
  specifications[]{_key, ${specificationItemFields}},
  includedAccessories,
  usageNotes,
  eventSuitability[]{_key, ${featureItemFields}},
  additionalImages[]{${mediaRefFields}},
  relatedEquipment[]->{${equipmentCardFields}},
  relatedServices[]->{${serviceCardFields}}
}`);

export const equipmentSlugsQuery = defineQuery(`*[_type == "equipmentItem" && defined(slug.current) && availability != "unavailable"]{
  "slug": slug.current
}`);

export const featuredEquipmentQuery = defineQuery(`*[_type == "equipmentItem" && featured == true && availability != "unavailable"] | order(sortOrder asc, title asc)[0...$limit]{
  ${equipmentCardFields}
}`);

export const equipmentCategoriesQuery = defineQuery(`*[_type == "equipmentCategory" && visible != false] | order(sortOrder asc, title asc){
  ${equipmentCategoryFields}
}`);

export const equipmentByCategoryQuery = defineQuery(`*[_type == "equipmentItem" && availability != "unavailable" && category->slug.current == $categorySlug] | order(sortOrder asc, title asc){
  ${equipmentCardFields}
}`);

export const equipmentCataloguePageQuery = defineQuery(`*[_type == "equipmentCataloguePage" && _id == "equipmentCataloguePage"][0]{
  title,
  eyebrow,
  heading,
  headingAccent,
  introduction,
  heroMedia{${mediaRefFields}},
  cta{${ctaFields}},
  secondaryCta{${ctaFields}},
  highlightsHeading,
  highlights[]{_key, ${featureItemFields}},
  catalogueEyebrow,
  catalogueHeading,
  catalogueDescription,
  searchPlaceholder,
  emptyStateMessage,
  closingHeading,
  closingDescription,
  closingCta{${ctaFields}},
  seo{${seoFields}}
}`);

export const galleryCategoriesQuery = defineQuery(`*[_type == "galleryCategory" && visible != false] | order(sortOrder asc, title asc){
  ${galleryCategoryFields}
}`);

/** Public gallery items — approved only. Draft isolation also uses Sanity perspective. */
export const galleryItemsQuery = defineQuery(`*[_type == "galleryItem" && approvalStatus == "approved"] | order(sortOrder asc, title asc){
  ${galleryItemCardFields}
}`);

export const featuredGalleryItemsQuery = defineQuery(`*[_type == "galleryItem" && featured == true && approvalStatus == "approved"] | order(sortOrder asc, title asc)[0...$limit]{
  ${galleryItemCardFields}
}`);

export const galleryItemsByCategoryQuery = defineQuery(`*[_type == "galleryItem" && approvalStatus == "approved" && category->slug.current == $categorySlug] | order(sortOrder asc, title asc){
  ${galleryItemCardFields}
}`);

export const galleryItemsByServiceQuery = defineQuery(`*[_type == "galleryItem" && approvalStatus == "approved" && relatedService->slug.current == $serviceSlug] | order(sortOrder asc, title asc){
  ${galleryItemCardFields}
}`);

export const galleryPageQuery = defineQuery(`*[_type == "galleryPage" && _id == "galleryPage"][0]{
  title,
  eyebrow,
  heading,
  headingAccent,
  introduction,
  heroMedia{${mediaRefFields}},
  heroMobileMedia{${mediaRefFields}},
  cta{${ctaFields}},
  secondaryCta{${ctaFields}},
  introEyebrow,
  introHeading,
  introHeadingAccent,
  introDescription,
  featuredEnabled,
  featuredEyebrow,
  featuredHeading,
  featuredDescription,
  "featuredItems": featuredItems[@->approvalStatus == "approved"]->{${galleryItemCardFields}},
  featuredCta{${ctaFields}},
  collectionEyebrow,
  collectionHeading,
  collectionDescription,
  searchPlaceholder,
  emptyStateMessage,
  showResultCount,
  showCategoryCounts,
  closingHeading,
  closingDescription,
  closingCta{${ctaFields}},
  seo{${seoFields}}
}`);

export const testimonialsQuery = defineQuery(`*[_type == "testimonial" && approvalStatus == "approved"] | order(sortOrder asc, authorName asc){
  ${testimonialCardFields}
}`);

export const featuredTestimonialsQuery = defineQuery(`*[_type == "testimonial" && featured == true && approvalStatus == "approved"] | order(sortOrder asc)[0...$limit]{
  ${testimonialCardFields}
}`);

export const faqsQuery = defineQuery(`*[_type == "faq"] | order(sortOrder asc, question asc){
  ${faqCardFields}
}`);

export const featuredFaqsQuery = defineQuery(`*[_type == "faq" && featured == true] | order(sortOrder asc, question asc)[0...$limit]{
  ${faqCardFields}
}`);

export const aboutPageQuery = defineQuery(`*[_type == "aboutPage" && _id == "aboutPage"][0]{
  title,
  eyebrow,
  heading,
  headingAccent,
  intro,
  heroMedia{${mediaRefFields}},
  secondaryMedia{${mediaRefFields}},
  cta{${ctaFields}},
  secondaryCta{${ctaFields}},
  storyEyebrow,
  storyHeading,
  brandStory,
  storyMedia{${mediaRefFields}},
  highlightedStatement,
  missionHeading,
  mission,
  visionHeading,
  vision,
  valuesHeading,
  valuesDescription,
  values[]{_key, title, description, iconKey},
  approachHeading,
  approachDescription,
  approachSteps[]{_key, ${stepItemFields}},
  teamHeading,
  teamMembers[]{
    name,
    role,
    bio,
    photo{${mediaRefFields}}
  },
  servicesHeading,
  servicesDescription,
  featuredServices[]->{${serviceCardFields}},
  galleryHeading,
  galleryDescription,
  "featuredGallery": featuredGallery[@->approvalStatus == "approved"]->{${galleryItemCardFields}},
  closingHeading,
  closingDescription,
  closingCta{${ctaFields}},
  closingSecondaryCta{${ctaFields}},
  seo{${seoFields}}
}`);

export const reviewsPageQuery = defineQuery(`*[_type == "reviewsPage" && _id == "reviewsPage"][0]{
  title,
  eyebrow,
  heading,
  introduction,
  cta{${ctaFields}},
  seo{${seoFields}}
}`);

export const faqPageQuery = defineQuery(`*[_type == "faqPage" && _id == "faqPage"][0]{
  title,
  eyebrow,
  heading,
  introduction,
  cta{${ctaFields}},
  seo{${seoFields}}
}`);

export const blogIndexPageQuery = defineQuery(`*[_type == "blogIndexPage" && _id == "blogIndexPage"][0]{
  title,
  eyebrow,
  heading,
  headingAccent,
  introduction,
  heroMedia{${mediaRefFields}},
  cta{${ctaFields}},
  seo{${seoFields}}
}`);

export const contactPageQuery = defineQuery(`*[_type == "contactPage" && _id == "contactPage"][0]{
  title,
  eyebrow,
  headingLead,
  headingAccent,
  introduction,
  heroMedia{${mediaRefFields}},
  formHeading,
  useSiteContactDetails,
  showSocialLinks,
  enquiryFormIntro,
  formSupportingText,
  submitLabel,
  submitHint,
  privacyConsentLabel,
  privacyPolicyUrl,
  eventTypeOptions[]{value, label},
  serviceInterestOptions[]{value, label},
  hireDurationOptions[]{value, label},
  budgetRangeOptions[]{value, label},
  discoverySourceOptions[]{value, label},
  successHeading,
  successMessage,
  errorMessage,
  reassurancePoints[]{_key, ${featureItemFields}},
  privacyNotice,
  mapEmbedUrl,
  cta{${ctaFields}},
  seo{${seoFields}}
}`);

export const locationPagesQuery = defineQuery(`*[_type == "locationPage" && defined(slug.current)] | order(sortOrder asc, title asc){
  _id,
  title,
  "slug": slug.current,
  introduction,
  summary,
  heroMedia{${mediaRefFields}},
  sortOrder,
  seo{${seoFields}}
}`);

export const locationSlugsQuery = defineQuery(`*[_type == "locationPage" && defined(slug.current)]{
  "slug": slug.current
}`);

export const locationBySlugQuery = defineQuery(`*[_type == "locationPage" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  eyebrow,
  introduction,
  summary,
  body,
  heroMedia{${mediaRefFields}},
  images[]{${mediaRefFields}},
  relevantServices[]->{${serviceCardFields}},
  faqs[]->{${faqCardFields}},
  "galleryItems": galleryItems[@->approvalStatus == "approved"]->{${galleryItemCardFields}},
  cta{${ctaFields}},
  sortOrder,
  seo{${seoFields}}
}`);

export const blogPostsQuery = defineQuery(`*[_type == "blogPost" && defined(publishedAt)] | order(publishedAt desc){
  _id,
  title,
  "slug": slug.current,
  excerpt,
  featuredImage{${mediaRefFields}},
  authorName,
  featured,
  "readingMinutes": select(defined(body) => round(length(pt::text(body)) / 1000)),
  publishedAt,
  updatedAt,
  aiGeneratedDraft,
  categories[]->{ _id, title, "slug": slug.current },
  tags,
  seo{${seoFields}}
}`);

export const blogSlugsQuery = defineQuery(`*[_type == "blogPost" && defined(slug.current) && defined(publishedAt)]{
  "slug": slug.current
}`);

export const blogPostBySlugQuery = defineQuery(`*[_type == "blogPost" && slug.current == $slug && defined(publishedAt)][0]{
  _id,
  title,
  "slug": slug.current,
  excerpt,
  body,
  featuredImage{${mediaRefFields}},
  authorName,
  featured,
  "readingMinutes": select(defined(body) => round(length(pt::text(body)) / 1000)),
  publishedAt,
  updatedAt,
  aiGeneratedDraft,
  categories[]->{ _id, title, "slug": slug.current, description },
  tags,
  relatedServices[]->{${serviceCardFields}},
  relatedArticles[]->{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    featuredImage{${mediaRefFields}},
    publishedAt
  },
  seo{${seoFields}}
}`);

export const blogCategoriesQuery = defineQuery(`*[_type == "blogCategory"] | order(title asc){
  _id,
  title,
  "slug": slug.current,
  description,
  seo{${seoFields}}
}`);

export const legalPageBySlugQuery = defineQuery(`*[_type == "legalPage" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  pageType,
  eyebrow,
  introduction,
  body,
  bodyPlain,
  effectiveDate,
  lastUpdated,
  seo{${seoFields}}
}`);

export const legalPagesQuery = defineQuery(`*[_type == "legalPage"] | order(title asc){
  _id,
  title,
  "slug": slug.current,
  pageType,
  effectiveDate,
  lastUpdated,
  seo{${seoFields}}
}`);

/** Cache tags used with sanityFetch / revalidation. */
/** Sanity evaluates the dates, and the cache lasts a minute, so offers come and go on time. */
export const currentOffersQuery = defineQuery(`*[
  _type == "offer" && defined(slug.current) &&
  (!defined(startDate) || startDate <= string::split(string(now()), "T")[0]) &&
  (!defined(endDate) || endDate >= string::split(string(now()), "T")[0])
] | order(coalesce(endDate, "9999") asc, _createdAt desc){
  _id,
  title,
  "slug": slug.current,
  summary,
  image{${mediaRefFields}},
  "serviceSlug": service->slug.current,
  endDate,
  terms
}`);

export const contentTags = {
  siteSettings: "siteSettings",
  navigation: "navigation",
  footer: "footer",
  homepage: "homepage",
  services: "services",
  equipment: "equipment",
  equipmentCategories: "equipmentCategories",
  equipmentCataloguePage: "equipmentCataloguePage",
  gallery: "gallery",
  galleryCategories: "galleryCategories",
  galleryPage: "galleryPage",
  testimonials: "testimonials",
  faqs: "faqs",
  about: "about",
  contact: "contact",
  reviewsPage: "reviewsPage",
  faqPage: "faqPage",
  blogIndexPage: "blogIndexPage",
  locations: "locations",
  blog: "blog",
  legal: "legal",
  offers: "offers",
} as const;
