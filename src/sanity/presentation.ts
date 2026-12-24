import { defineLocations, type PresentationPluginOptions } from "sanity/presentation";

import { legalPathFromSlug } from "@/features/legal/legal-paths";

/**
 * Preview tool configuration. It opens the site the Studio itself is running on.
 * Draft enable uses next-sanity `defineEnableDraftMode` at `/api/draft-mode/enable`.
 */

type Selected = { title?: string; slug?: string } | null;

/** "Shown on" links at the top of a document, so editors can jump to the page. */
function pageAt(prefix: string, listTitle?: string, listHref?: string) {
  return defineLocations({
    select: { title: "title", slug: "slug.current" },
    resolve: (doc: Selected) => ({
      locations: [
        ...(doc?.slug ? [{ title: doc.title || "This page", href: `${prefix}${doc.slug}/` }] : []),
        ...(listTitle && listHref ? [{ title: listTitle, href: listHref }] : []),
      ],
    }),
  });
}

function shownOn(...pages: Array<[title: string, href: string]>) {
  return defineLocations({ locations: pages.map(([title, href]) => ({ title, href })) });
}

const everyPage = defineLocations({
  message: "This appears on every page of the website.",
  tone: "positive",
  locations: [{ title: "Homepage", href: "/" }],
});

export const presentationConfig: PresentationPluginOptions = {
  title: "Preview",
  resolve: {
    locations: {
      siteSettings: everyPage,
      navigation: everyPage,
      footer: everyPage,
      homepage: shownOn(["Homepage", "/"]),
      service: pageAt("/experiences/", "Homepage", "/"),
      equipmentItem: pageAt("/equipment/", "Equipment", "/equipment/"),
      equipmentCategory: shownOn(["Equipment", "/equipment/"]),
      equipmentCataloguePage: shownOn(["Equipment", "/equipment/"]),
      galleryItem: shownOn(["Gallery", "/gallery/"]),
      galleryCategory: shownOn(["Gallery", "/gallery/"]),
      galleryPage: shownOn(["Gallery", "/gallery/"]),
      testimonial: shownOn(["Reviews", "/reviews/"], ["Homepage", "/"]),
      reviewsPage: shownOn(["Reviews", "/reviews/"]),
      faq: shownOn(["FAQs", "/faq/"]),
      faqPage: shownOn(["FAQs", "/faq/"]),
      aboutPage: shownOn(["About", "/about/"]),
      contactPage: shownOn(["Contact", "/contact/"]),
      blogPost: pageAt("/blog/", "Blog", "/blog/"),
      blogCategory: shownOn(["Blog", "/blog/"]),
      blogIndexPage: shownOn(["Blog", "/blog/"]),
      locationPage: pageAt("/locations/"),
      legalPage: defineLocations({
        select: { title: "title", slug: "slug.current" },
        resolve: (doc: Selected) => ({
          locations: doc?.slug
            ? [{ title: doc.title || "This page", href: legalPathFromSlug(doc.slug) }]
            : [],
        }),
      }),
      offer: shownOn(["Offers", "/offers/"]),
    },
  },
  previewUrl: {
    previewMode: {
      enable: "/api/draft-mode/enable",
      disable: "/api/draft-mode/disable",
    },
  },
};
