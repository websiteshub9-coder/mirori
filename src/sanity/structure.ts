import type { StructureResolver } from "sanity/structure";

import { SINGLETON_IDS } from "./lib/singletons";

/**
 * Studio desk organised around business tasks.
 * Singleton document IDs are fixed — keep aligned with SINGLETON_IDS.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Mirori Content")
    .items([
      S.listItem()
        .title("Start here")
        .id("start-here")
        .child(
          S.list()
            .title("Start here")
            .items([
              S.listItem()
                .title("Website Settings")
                .id("start-siteSettings")
                .child(
                  S.document()
                    .schemaType("siteSettings")
                    .documentId(SINGLETON_IDS.siteSettings),
                ),
              S.listItem()
                .title("Homepage")
                .id("start-homepage")
                .child(
                  S.document().schemaType("homepage").documentId(SINGLETON_IDS.homepage),
                ),
              S.listItem()
                .title("Navigation")
                .id("start-navigation")
                .child(
                  S.document()
                    .schemaType("navigation")
                    .documentId(SINGLETON_IDS.navigation),
                ),
              S.listItem()
                .title("Footer")
                .id("start-footer")
                .child(S.document().schemaType("footer").documentId(SINGLETON_IDS.footer)),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title("Website Settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId(SINGLETON_IDS.siteSettings),
        ),

      S.listItem()
        .title("Homepage")
        .id("homepage")
        .child(S.document().schemaType("homepage").documentId(SINGLETON_IDS.homepage)),

      S.listItem()
        .title("Website Pages")
        .id("website-pages")
        .child(
          S.list()
            .title("Website Pages")
            .items([
              S.listItem()
                .title("About")
                .id("aboutPage")
                .child(
                  S.document().schemaType("aboutPage").documentId(SINGLETON_IDS.aboutPage),
                ),
              S.listItem()
                .title("Contact")
                .id("contactPage")
                .child(
                  S.document()
                    .schemaType("contactPage")
                    .documentId(SINGLETON_IDS.contactPage),
                ),
              S.listItem()
                .title("Reviews")
                .id("reviewsPage")
                .child(
                  S.document()
                    .schemaType("reviewsPage")
                    .documentId(SINGLETON_IDS.reviewsPage),
                ),
              S.listItem()
                .title("FAQ")
                .id("faqPage")
                .child(
                  S.document().schemaType("faqPage").documentId(SINGLETON_IDS.faqPage),
                ),
              S.documentTypeListItem("legalPage")
                .title("Privacy & Cookie Policies")
                .id("legal-pages"),
            ]),
        ),

      S.divider(),

      S.documentTypeListItem("service").title("Services"),

      S.listItem()
        .title("Equipment & Supplies")
        .id("equipment")
        .child(
          S.list()
            .title("Equipment & Supplies")
            .items([
              S.listItem()
                .title("Catalogue page")
                .id("equipmentCataloguePage")
                .child(
                  S.document()
                    .schemaType("equipmentCataloguePage")
                    .documentId(SINGLETON_IDS.equipmentCataloguePage),
                ),
              S.documentTypeListItem("equipmentCategory").title("Categories"),
              S.documentTypeListItem("equipmentItem").title("Equipment items"),
            ]),
        ),

      S.listItem()
        .title("Gallery")
        .id("gallery")
        .child(
          S.list()
            .title("Gallery")
            .items([
              S.listItem()
                .title("Gallery page")
                .id("galleryPage")
                .child(
                  S.document()
                    .schemaType("galleryPage")
                    .documentId(SINGLETON_IDS.galleryPage),
                ),
              S.documentTypeListItem("galleryCategory").title("Categories"),
              S.documentTypeListItem("galleryItem").title("Gallery items"),
            ]),
        ),

      S.listItem()
        .title("Website Content")
        .id("website-content")
        .child(
          S.list()
            .title("Website Content")
            .items([
              S.documentTypeListItem("testimonial").title("Testimonials"),
              S.documentTypeListItem("faq").title("FAQ entries"),
            ]),
        ),

      S.listItem()
        .title("Blog & News")
        .id("blog")
        .child(
          S.list()
            .title("Blog & News")
            .items([
              S.listItem()
                .title("Blog index page")
                .id("blogIndexPage")
                .child(
                  S.document()
                    .schemaType("blogIndexPage")
                    .documentId(SINGLETON_IDS.blogIndexPage),
                ),
              S.documentTypeListItem("blogPost").title("Articles"),
              S.documentTypeListItem("blogCategory").title("Categories"),
            ]),
        ),

      S.documentTypeListItem("locationPage").title("Locations"),

      S.divider(),

      S.listItem()
        .title("Navigation & Footer")
        .id("nav-footer")
        .child(
          S.list()
            .title("Navigation & Footer")
            .items([
              S.listItem()
                .title("Navigation")
                .id("navigation")
                .child(
                  S.document()
                    .schemaType("navigation")
                    .documentId(SINGLETON_IDS.navigation),
                ),
              S.listItem()
                .title("Footer")
                .id("footer")
                .child(S.document().schemaType("footer").documentId(SINGLETON_IDS.footer)),
            ]),
        ),
    ]);
