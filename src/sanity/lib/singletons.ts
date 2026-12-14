/**
 * Fixed document IDs for singleton content.
 * Desk structure and newDocumentOptions must stay aligned with this list.
 */
export const SINGLETON_TYPES = [
  "siteSettings",
  "navigation",
  "footer",
  "homepage",
  "aboutPage",
  "contactPage",
  "equipmentCataloguePage",
  "galleryPage",
  "reviewsPage",
  "faqPage",
  "blogIndexPage",
] as const;

export type SingletonType = (typeof SINGLETON_TYPES)[number];

export const SINGLETON_IDS: Record<SingletonType, string> = {
  siteSettings: "siteSettings",
  navigation: "navigation",
  footer: "footer",
  homepage: "homepage",
  aboutPage: "aboutPage",
  contactPage: "contactPage",
  equipmentCataloguePage: "equipmentCataloguePage",
  galleryPage: "galleryPage",
  reviewsPage: "reviewsPage",
  faqPage: "faqPage",
  blogIndexPage: "blogIndexPage",
};

export function isSingletonType(type: string): type is SingletonType {
  return (SINGLETON_TYPES as readonly string[]).includes(type);
}
