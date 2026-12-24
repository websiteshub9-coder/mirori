/**
 * Proposed public route map for Phase 1 architecture.
 * Final URLs must be reconciled against WordPress in the migration phase.
 */
export const proposedRoutes = {
  home: "/",
  experiences: {
    photoBooth360: "/experiences/360-photo-booth-hire/",
    aiPhotoBooth: "/experiences/ai-photo-booth-hire/",
    weddingPhotoVideo: "/experiences/wedding-event-photography/",
    eventEquipment: "/experiences/event-equipment-supplies/",
  },
  equipment: "/equipment/",
  gallery: "/gallery/",
  reviews: "/reviews/",
  faq: "/faq/",
  about: "/about/",
  contact: "/contact/",
  blog: "/blog/",
  blogPost: "/blog/[slug]/",
  locations: {
    london: "/locations/london/",
    manchester: "/locations/manchester/",
    ukWide: "/locations/uk-wide/",
  },
  offers: "/offers/",
  privacy: "/privacy-policy/",
  cookies: "/cookie-policy/",
  studio: "/studio",
} as const;

export const apiRoutes = {
  health: "/api/health",
  enquiries: "/api/enquiries",
  integrations: {
    enquiries: "/api/integrations/enquiries",
  },
  content: {
    services: "/api/content/services",
    equipment: "/api/content/equipment",
    faqs: "/api/content/faqs",
    serviceAreas: "/api/content/service-areas",
    pricing: "/api/content/pricing",
  },
  webhooks: {
    sanity: "/api/webhooks/sanity",
  },
  revalidate: "/api/revalidate",
  media: {
    uploadUrl: "/api/media/upload-url",
  },
  draftMode: {
    enable: "/api/draft-mode/enable",
    disable: "/api/draft-mode/disable",
  },
  openapi: "/api/openapi",
} as const;
