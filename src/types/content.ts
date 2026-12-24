/**
 * Frontend content contracts for Sanity query results.
 * Keep aligned with GROQ projections in src/sanity/queries.
 */

import type { HomepageSectionType } from "@/sanity/lib/validation";

export type CtaStyle = "primary" | "secondary" | "text";

export type SeoContent = {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalPath?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: R2MediaContent | null;
  noIndex?: boolean | null;
};

export type R2MediaContent = {
  /** Absent for images uploaded in Studio. */
  objectKey?: string | null;
  publicUrl: string;
  mediaType: "image" | "video";
  originalFilename?: string | null;
  mimeType?: string | null;
  fileSize?: number | null;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  altText?: string | null;
  caption?: string | null;
  category?: string | null;
  uploadedAt?: string | null;
  sourceUrl?: string | null;
  licenceType?: string | null;
  attribution?: string | null;
  clientApprovalStatus?: string | null;
};

export type SanityImageContent = {
  asset?: {
    _id?: string;
    url?: string | null;
    metadata?: {
      dimensions?: { width?: number; height?: number } | null;
      lqip?: string | null;
    } | null;
  } | null;
  hotspot?: { x?: number | null; y?: number | null; width?: number | null; height?: number | null } | null;
  crop?: unknown;
  alt?: string | null;
};

export type MediaRefContent = {
  source: "r2" | "sanity";
  r2?: R2MediaContent | null;
  sanityImage?: SanityImageContent | null;
};

/** Optional short homepage panel loop — Sanity file today, R2-ready. */
export type ServicePanelVideoContent = {
  file?: {
    asset?: {
      _id?: string;
      url?: string | null;
      mimeType?: string | null;
      size?: number | null;
      originalFilename?: string | null;
    } | null;
  } | null;
  r2?: R2MediaContent | null;
  poster?: MediaRefContent | null;
};

export type CtaContent = {
  label: string;
  href: string;
  style?: CtaStyle | null;
  openInNewTab?: boolean | null;
};

export type LinkContent = {
  label: string;
  linkType: "internal" | "external";
  href: string;
  openInNewTab?: boolean | null;
};

export type PricingContent = {
  priceOnRequest?: boolean | null;
  price?: number | null;
  currency?: string | null;
  priceLabel?: string | null;
  pricingExplanation?: string | null;
};

export type FeatureItemContent = {
  title: string;
  description?: string | null;
  iconKey?: string | null;
};

export type OrbitRing = "inner" | "middle" | "outer";

export type OrbitAnimationPreset = "calm" | "standard" | "lively";

export type StepItemContent = {
  title: string;
  description: string;
  stepNumber?: number | null;
  iconKey?: string | null;
};

export type SocialLinkContent = {
  platform: string;
  label?: string | null;
  url: string;
};

export type BusinessAddressContent = {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  region?: string | null;
  postalCode?: string | null;
  country?: string | null;
  displayText?: string | null;
};

export type OpeningHoursContent = {
  day: string;
  closed?: boolean | null;
  opensAt?: string | null;
  closesAt?: string | null;
  note?: string | null;
};

export type ServiceCardContent = {
  _id: string;
  title: string;
  slug: string;
  homepageTitle?: string | null;
  shortDescription?: string | null;
  summary?: string | null;
  pricing?: PricingContent | null;
  startingPriceLabel?: string | null;
  heroMedia?: MediaRefContent | null;
  /** Homepage service panel image. Falls back to heroMedia when empty. */
  homepagePanelImage?: MediaRefContent | null;
  /** Optional muted homepage panel video (5–10s). Falls back to the panel image. */
  panelVideo?: ServicePanelVideoContent | null;
  featured?: boolean | null;
  sortOrder?: number | null;
  seo?: SeoContent | null;
};

export type OrbitNodeContent = {
  _key?: string;
  label: string;
  iconKey?: string | null;
  orbit?: OrbitRing | null;
  enabled?: boolean | null;
  sortOrder?: number | null;
  href?: string | null;
  service?: ServiceCardContent | null;
};

/** Full service detail document (serviceBySlugQuery). */
export type ServiceGalleryEntry = MediaRefContent & {
  _key?: string;
  _type?: "mediaRef";
};

export type ServiceDetailContent = ServiceCardContent & {
  eyebrow?: string | null;
  description?: unknown;
  gallery?: Array<ServiceGalleryEntry | GalleryItemContent> | null;
  features?: FeatureItemContent[] | null;
  benefits?: FeatureItemContent[] | null;
  howItWorks?: StepItemContent[] | null;
  eventTypes?: FeatureItemContent[] | null;
  faqs?: FaqContent[] | null;
  testimonials?: TestimonialContent[] | null;
  relatedEquipment?: EquipmentCardContent[] | null;
  cta?: CtaContent | null;
  secondaryCta?: CtaContent | null;
  enquiryHeading?: string | null;
  enquiryDescription?: string | null;
  /** "experience" opts the service into the editorial experience layout. */
  pageLayout?: ServicePageLayout | null;
  heroHeading?: string | null;
  heroDescription?: string | null;
  heroMobileMedia?: MediaRefContent | null;
  benefitsHeading?: string | null;
  introHeading?: string | null;
  introHeadingAccent?: string | null;
  introSubheading?: string | null;
  introMedia?: MediaRefContent | null;
  howItWorksHeading?: string | null;
  breadcrumbLabel?: string | null;
  heroHeadingAccent?: string | null;
  galleryHeading?: string | null;
  galleryDescription?: string | null;
  galleryCta?: CtaContent | null;
  enquiryCta?: CtaContent | null;
  equipmentHeading?: string | null;
  equipmentDescription?: string | null;
  equipmentCta?: CtaContent | null;
  relatedHeading?: string | null;
  relatedServices?: ServiceCardContent[] | null;
  /** Approved gallery items whose related service is this service (auto top-up). */
  relatedGallery?: GalleryItemContent[] | null;
};

export type ServicePageLayout = "standard" | "experience";

export type EquipmentCategorySummary = {
  _id: string;
  title: string;
  slug: string;
  description?: string | null;
  sortOrder?: number | null;
  visible?: boolean | null;
  image?: MediaRefContent | null;
  seo?: SeoContent | null;
};

export type SpecificationItemContent = {
  label: string;
  value: string;
};

/** Card / list projection for equipment items (shared across the site). */
export type EquipmentCardContent = {
  _id: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  summary?: string | null;
  category?: EquipmentCategorySummary | null;
  /** Legacy string category from Phase 2A — prefer `category`. */
  categoryKey?: string | null;
  subcategory?: string | null;
  availability?: string | null;
  featured?: boolean | null;
  sortOrder?: number | null;
  unit?: string | null;
  pricing?: PricingContent | null;
  mainImage?: MediaRefContent | null;
  media?: R2MediaContent | null;
  enquiryCtaLabel?: string | null;
  seo?: SeoContent | null;
};

/** Full equipment detail document (equipmentBySlugQuery). */
export type EquipmentDetailContent = EquipmentCardContent & {
  description?: unknown;
  features?: FeatureItemContent[] | null;
  specifications?: SpecificationItemContent[] | null;
  includedAccessories?: string[] | null;
  usageNotes?: string | null;
  eventSuitability?: FeatureItemContent[] | null;
  additionalImages?: MediaRefContent[] | null;
  relatedEquipment?: EquipmentCardContent[] | null;
  relatedServices?: ServiceCardContent[] | null;
};

export type EquipmentCataloguePageContent = {
  title?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  headingAccent?: string | null;
  introduction?: string | null;
  heroMedia?: MediaRefContent | null;
  cta?: CtaContent | null;
  secondaryCta?: CtaContent | null;
  highlightsHeading?: string | null;
  highlights?: FeatureItemContent[] | null;
  catalogueEyebrow?: string | null;
  catalogueHeading?: string | null;
  catalogueDescription?: string | null;
  searchPlaceholder?: string | null;
  emptyStateMessage?: string | null;
  closingHeading?: string | null;
  closingDescription?: string | null;
  closingCta?: CtaContent | null;
  seo?: SeoContent | null;
};

export type GalleryCategorySummary = {
  _id: string;
  title: string;
  slug: string;
  description?: string | null;
  sortOrder?: number | null;
  visible?: boolean | null;
  image?: MediaRefContent | null;
  relatedService?: { _id: string; title: string; slug: string } | null;
  seo?: SeoContent | null;
};

/** Card / list projection for gallery portfolio items. */
export type GalleryItemContent = {
  _id: string;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  altText?: string | null;
  caption?: string | null;
  eventType?: string | null;
  eventDate?: string | null;
  locationLabel?: string | null;
  featured?: boolean | null;
  sortOrder?: number | null;
  approvalStatus?: string | null;
  /** Grid crop: auto | portrait | tall | square | landscape. */
  cardShape?: string | null;
  media?: MediaRefContent | null;
  posterImage?: MediaRefContent | null;
  category?: GalleryCategorySummary | null;
  relatedService?: { _id: string; title: string; slug: string } | null;
  seo?: SeoContent | null;
};

export type GalleryPageContent = {
  title?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  headingAccent?: string | null;
  /** Hero description. */
  introduction?: string | null;
  heroMedia?: MediaRefContent | null;
  heroMobileMedia?: MediaRefContent | null;
  cta?: CtaContent | null;
  secondaryCta?: CtaContent | null;
  introEyebrow?: string | null;
  introHeading?: string | null;
  introHeadingAccent?: string | null;
  introDescription?: string | null;
  featuredEnabled?: boolean | null;
  featuredEyebrow?: string | null;
  featuredHeading?: string | null;
  featuredDescription?: string | null;
  featuredItems?: Array<GalleryItemContent | null> | null;
  featuredCta?: CtaContent | null;
  collectionEyebrow?: string | null;
  collectionHeading?: string | null;
  collectionDescription?: string | null;
  searchPlaceholder?: string | null;
  emptyStateMessage?: string | null;
  showResultCount?: boolean | null;
  showCategoryCounts?: boolean | null;
  closingHeading?: string | null;
  closingDescription?: string | null;
  closingCta?: CtaContent | null;
  seo?: SeoContent | null;
};

export type TestimonialContent = {
  _id: string;
  authorName: string;
  quote: string;
  designation?: string | null;
  company?: string | null;
  rating?: number | null;
  eventType?: string | null;
  eventDate?: string | null;
  source?: string | null;
  featured?: boolean | null;
  sortOrder?: number | null;
  approvalStatus?: string | null;
  externalUrl?: string | null;
  ctaLabel?: string | null;
  customerImage?: MediaRefContent | null;
  relatedService?: { _id: string; title: string; slug: string } | null;
};

export type FaqContent = {
  _id: string;
  question: string;
  answer?: unknown;
  answerPlain?: string | null;
  category?: string | null;
  featured?: boolean | null;
  sortOrder?: number | null;
  relatedService?: { _id: string; title: string; slug: string } | null;
};

export type PolaroidSlot = "upperLeft" | "lowerLeft" | "main" | "rightRear";

export type PolaroidFrameContent = {
  _key?: string;
  slot: PolaroidSlot;
  media?: MediaRefContent | null;
  caption?: string | null;
};

export type SectionBaseContent = {
  _type: HomepageSectionType;
  _key: string;
  visible?: boolean | null;
  heading?: string | null;
  description?: string | null;
  cta?: CtaContent | null;
};

export type HomepageSectionContent = SectionBaseContent & {
  eyebrow?: string | null;
  formIntro?: string | null;
  formEyebrow?: string | null;
  supportingText?: string | null;
  media?: MediaRefContent | null;
  polaroids?: PolaroidFrameContent[] | null;
  trustItems?: FeatureItemContent[] | null;
  secondaryCta?: CtaContent | null;
  maxItems?: number | null;
  /** Homepage gallery: rotate Polaroid frames through the image pool. */
  enableAutoRotation?: boolean | null;
  services?: ServiceCardContent[] | null;
  items?: Array<FeatureItemContent | GalleryItemContent | EquipmentCardContent> | null;
  testimonials?: TestimonialContent[] | null;
  steps?: StepItemContent[] | null;
  faqs?: FaqContent[] | null;
  body?: unknown;
  centreLabel?: string | null;
  animationPreset?: OrbitAnimationPreset | null;
  nodes?: OrbitNodeContent[] | null;
};

export type SiteSettingsContent = {
  siteName?: string | null;
  legalName?: string | null;
  tagline?: string | null;
  businessDescription?: string | null;
  logo?: MediaRefContent | null;
  logoAlt?: MediaRefContent | null;
  favicon?: MediaRefContent | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  whatsappNumber?: string | null;
  whatsappUrl?: string | null;
  whatsappDefaultMessage?: string | null;
  whatsappPopup?: {
    enabled?: boolean | null;
    title?: string | null;
    message?: string | null;
    buttonLabel?: string | null;
  } | null;
  address?: BusinessAddressContent | null;
  privacyDetails?: {
    email?: string | null;
    companyNumber?: string | null;
    registrationNumber?: string | null;
    enquiryRetention?: string | null;
  } | null;
  openingHours?: OpeningHoursContent[] | null;
  serviceAreas?: string[] | null;
  socialLinks?: SocialLinkContent[] | null;
  defaultSeo?: SeoContent | null;
  defaultOgImage?: R2MediaContent | null;
  analytics?: {
    enabled?: boolean | null;
    provider?: string | null;
    measurementId?: string | null;
    anonymizeIp?: boolean | null;
  } | null;
  cookieConsent?: {
    enabled?: boolean | null;
    title?: string | null;
    message?: string | null;
    acceptLabel?: string | null;
    declineLabel?: string | null;
    manageLabel?: string | null;
    policyLink?: LinkContent | null;
    privacyLinkLabel?: string | null;
    preferencesTitle?: string | null;
    necessaryDescription?: string | null;
    analyticsDescription?: string | null;
    marketingDescription?: string | null;
    saveLabel?: string | null;
  } | null;
  globalCta?: CtaContent | null;
};

export type NavigationContent = {
  title?: string | null;
  primaryItems?: Array<{
    label: string;
    href: string;
    visible?: boolean | null;
    openInNewTab?: boolean | null;
    children?: Array<{
      label: string;
      href: string;
      visible?: boolean | null;
    }> | null;
  }> | null;
  cta?: CtaContent | null;
};

export type FooterContent = {
  title?: string | null;
  description?: string | null;
  logo?: MediaRefContent | null;
  navigationGroups?: Array<{
    title: string;
    links?: LinkContent[] | null;
  }> | null;
  showContactDetails?: boolean | null;
  showSocialLinks?: boolean | null;
  legalLinks?: LinkContent[] | null;
  copyrightText?: string | null;
};

export type HomepageContent = {
  title?: string | null;
  seo?: SeoContent | null;
  sections?: HomepageSectionContent[] | null;
};

export type ValueItemContent = {
  title: string;
  description?: string | null;
  iconKey?: string | null;
};

export type TeamMemberContent = {
  name: string;
  role?: string | null;
  bio?: string | null;
  photo?: MediaRefContent | null;
};

export type AboutPageContent = {
  title?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  headingAccent?: string | null;
  intro?: string | null;
  heroMedia?: MediaRefContent | null;
  secondaryMedia?: MediaRefContent | null;
  cta?: CtaContent | null;
  secondaryCta?: CtaContent | null;
  storyEyebrow?: string | null;
  storyHeading?: string | null;
  brandStory?: unknown;
  storyMedia?: MediaRefContent | null;
  highlightedStatement?: string | null;
  missionHeading?: string | null;
  mission?: string | null;
  visionHeading?: string | null;
  vision?: string | null;
  valuesHeading?: string | null;
  valuesDescription?: string | null;
  values?: ValueItemContent[] | null;
  approachHeading?: string | null;
  approachDescription?: string | null;
  approachSteps?: StepItemContent[] | null;
  teamHeading?: string | null;
  teamMembers?: TeamMemberContent[] | null;
  servicesHeading?: string | null;
  servicesDescription?: string | null;
  featuredServices?: ServiceCardContent[] | null;
  galleryHeading?: string | null;
  galleryDescription?: string | null;
  featuredGallery?: Array<GalleryItemContent | null> | null;
  closingHeading?: string | null;
  closingDescription?: string | null;
  closingCta?: CtaContent | null;
  closingSecondaryCta?: CtaContent | null;
  seo?: SeoContent | null;
};

export type SimpleListingPageContent = {
  title?: string | null;
  eyebrow?: string | null;
  heading?: string | null;
  headingAccent?: string | null;
  introduction?: string | null;
  heroMedia?: MediaRefContent | null;
  cta?: CtaContent | null;
  seo?: SeoContent | null;
};

export type EnquiryOptionContent = {
  value: string;
  label: string;
};

export type ContactPageContent = {
  title?: string | null;
  eyebrow?: string | null;
  headingLead?: string | null;
  headingAccent?: string | null;
  introduction?: string | null;
  heroMedia?: MediaRefContent | null;
  formHeading?: string | null;
  useSiteContactDetails?: boolean | null;
  showSocialLinks?: boolean | null;
  enquiryFormIntro?: string | null;
  formSupportingText?: string | null;
  submitLabel?: string | null;
  submitHint?: string | null;
  privacyConsentLabel?: string | null;
  privacyPolicyUrl?: string | null;
  eventTypeOptions?: EnquiryOptionContent[] | null;
  serviceInterestOptions?: EnquiryOptionContent[] | null;
  hireDurationOptions?: EnquiryOptionContent[] | null;
  budgetRangeOptions?: EnquiryOptionContent[] | null;
  discoverySourceOptions?: EnquiryOptionContent[] | null;
  successHeading?: string | null;
  successMessage?: string | null;
  errorMessage?: string | null;
  reassurancePoints?: FeatureItemContent[] | null;
  privacyNotice?: unknown;
  mapEmbedUrl?: string | null;
  cta?: CtaContent | null;
  seo?: SeoContent | null;
};

export type BlogCategoryContent = {
  _id: string;
  title: string;
  slug: string;
  description?: string | null;
  seo?: SeoContent | null;
};

export type BlogPostCardContent = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: MediaRefContent | null;
  authorName?: string | null;
  featured?: boolean | null;
  readingMinutes?: number | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  aiGeneratedDraft?: boolean | null;
  categories?: BlogCategoryContent[] | null;
  tags?: string[] | null;
  seo?: SeoContent | null;
};

export type BlogPostDetailContent = BlogPostCardContent & {
  body?: unknown;
  relatedServices?: ServiceCardContent[] | null;
  relatedArticles?: BlogPostCardContent[] | null;
};

export type LocationPageContent = {
  _id: string;
  title: string;
  slug: string;
  eyebrow?: string | null;
  introduction?: string | null;
  summary?: string | null;
  body?: unknown;
  heroMedia?: MediaRefContent | null;
  images?: MediaRefContent[] | null;
  relevantServices?: ServiceCardContent[] | null;
  faqs?: FaqContent[] | null;
  galleryItems?: GalleryItemContent[] | null;
  cta?: CtaContent | null;
  sortOrder?: number | null;
  seo?: SeoContent | null;
};

export type OfferContent = {
  _id: string;
  title: string;
  slug: string;
  summary?: string | null;
  image?: MediaRefContent | null;
  serviceSlug?: string | null;
  endDate?: string | null;
  terms?: string | null;
};

export type LegalPageContent = {
  _id: string;
  title: string;
  slug: string;
  pageType?: string | null;
  eyebrow?: string | null;
  introduction?: string | null;
  body?: unknown;
  bodyPlain?: string | null;
  effectiveDate?: string | null;
  lastUpdated?: string | null;
  seo?: SeoContent | null;
};
