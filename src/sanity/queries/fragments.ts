/**
 * Shared GROQ projections. Keep field names aligned with content contracts
 * in src/types/content.ts.
 */

export const seoFields = /* groq */ `
  metaTitle,
  metaDescription,
  canonicalPath,
  ogTitle,
  ogDescription,
  ogImage{
    objectKey,
    publicUrl,
    mediaType,
    altText,
    width,
    height
  },
  noIndex
`;

export const r2MediaFields = /* groq */ `
  objectKey,
  publicUrl,
  mediaType,
  originalFilename,
  mimeType,
  fileSize,
  width,
  height,
  durationSeconds,
  altText,
  caption,
  category,
  uploadedAt,
  sourceUrl,
  licenceType,
  attribution,
  clientApprovalStatus
`;

export const mediaRefFields = /* groq */ `
  source,
  r2{${r2MediaFields}},
  sanityImage{
    asset->{
      _id,
      url,
      metadata{ dimensions{ width, height }, lqip }
    },
    hotspot,
    crop,
    alt
  }
`;

export const ctaFields = /* groq */ `
  label,
  href,
  style,
  openInNewTab
`;

export const linkFields = /* groq */ `
  label,
  linkType,
  href,
  openInNewTab
`;

export const pricingFields = /* groq */ `
  priceOnRequest,
  price,
  currency,
  priceLabel,
  pricingExplanation
`;

export const featureItemFields = /* groq */ `
  title,
  description,
  iconKey
`;

export const stepItemFields = /* groq */ `
  title,
  description,
  stepNumber,
  iconKey
`;

export const servicePanelVideoFields = /* groq */ `
  file{
    asset->{
      _id,
      url,
      mimeType,
      size,
      originalFilename
    }
  },
  r2{${r2MediaFields}},
  poster{${mediaRefFields}}
`;

export const serviceCardFields = /* groq */ `
  _id,
  title,
  homepageTitle,
  "slug": slug.current,
  shortDescription,
  summary,
  pricing{${pricingFields}},
  startingPriceLabel,
  heroMedia{${mediaRefFields}},
  homepagePanelImage{${mediaRefFields}},
  panelVideo{${servicePanelVideoFields}},
  featured,
  sortOrder,
  seo{${seoFields}}
`;

export const orbitNodeFields = /* groq */ `
  _key,
  label,
  iconKey,
  orbit,
  enabled,
  sortOrder,
  href,
  service->{${serviceCardFields}}
`;

export const galleryCategoryFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  description,
  sortOrder,
  visible,
  image{${mediaRefFields}},
  relatedService->{
    _id,
    title,
    "slug": slug.current
  },
  seo{${seoFields}}
`;

export const galleryItemCardFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  description,
  altText,
  caption,
  eventType,
  eventDate,
  locationLabel,
  featured,
  sortOrder,
  approvalStatus,
  cardShape,
  media{${mediaRefFields}},
  posterImage{${mediaRefFields}},
  category->{${galleryCategoryFields}},
  relatedService->{
    _id,
    title,
    "slug": slug.current
  },
  seo{${seoFields}}
`;

export const testimonialCardFields = /* groq */ `
  _id,
  authorName,
  designation,
  company,
  quote,
  rating,
  eventType,
  eventDate,
  source,
  featured,
  sortOrder,
  approvalStatus,
  externalUrl,
  ctaLabel,
  customerImage{${mediaRefFields}},
  relatedService->{
    _id,
    title,
    "slug": slug.current
  }
`;

export const faqCardFields = /* groq */ `
  _id,
  question,
  answer,
  answerPlain,
  category,
  featured,
  sortOrder,
  relatedService->{
    _id,
    title,
    "slug": slug.current
  }
`;

export const equipmentCategoryFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  description,
  sortOrder,
  visible,
  image{${mediaRefFields}},
  seo{${seoFields}}
`;

export const equipmentCardFields = /* groq */ `
  _id,
  title,
  "slug": slug.current,
  shortDescription,
  summary,
  category->{${equipmentCategoryFields}},
  categoryKey,
  subcategory,
  availability,
  featured,
  sortOrder,
  unit,
  enquiryCtaLabel,
  pricing{${pricingFields}},
  mainImage{${mediaRefFields}},
  media{${r2MediaFields}},
  seo{${seoFields}}
`;

export const specificationItemFields = /* groq */ `
  label,
  value
`;
