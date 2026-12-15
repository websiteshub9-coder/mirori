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
        .title("Website settings")
        .id("website-settings")
        .child(
          S.list()
            .title("Website settings")
            .items([
              S.listItem()
                .title("Site settings")
                .id("siteSettings")
                .child(
                  S.document()
                    .schemaType("siteSettings")
                    .documentId(SINGLETON_IDS.siteSettings),
                ),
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
                .child(
                  S.document().schemaType("footer").documentId(SINGLETON_IDS.footer),
                ),
            ]),
        ),

      S.listItem()
        .title("Homepage")
        .id("homepage")
        .child(S.document().schemaType("homepage").documentId(SINGLETON_IDS.homepage)),

      S.divider(),

      S.documentTypeListItem("service").title("Services"),

      S.listItem()
        .title("Equipment")
        .id("equipment")
        .child(
          S.list()
            .title("Equipment")
            .items([
              S.listItem()
                .title("Equipment catalogue page")
                .id("equipmentCataloguePage")
                .child(
                  S.document()
                    .schemaType("equipmentCataloguePage")
                    .documentId(SINGLETON_IDS.equipmentCataloguePage),
                ),
              S.documentTypeListItem("equipmentCategory").title("Equipment categories"),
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
              S.documentTypeListItem("galleryCategory").title("Gallery categories"),
              S.documentTypeListItem("galleryItem").title("Gallery items"),
            ]),
        ),

      S.listItem()
        .title("Company")
        .id("company")
        .child(
          S.list()
            .title("Company")
            .items([
              S.listItem()
                .title("About page")
                .id("aboutPage")
                .child(
                  S.document().schemaType("aboutPage").documentId(SINGLETON_IDS.aboutPage),
                ),
              S.listItem()
                .title("Reviews page")
                .id("reviewsPage")
                .child(
                  S.document()
                    .schemaType("reviewsPage")
                    .documentId(SINGLETON_IDS.reviewsPage),
                ),
              S.documentTypeListItem("testimonial").title("Testimonials"),
              S.listItem()
                .title("FAQ page")
                .id("faqPage")
                .child(
                  S.document().schemaType("faqPage").documentId(SINGLETON_IDS.faqPage),
                ),
              S.documentTypeListItem("faq").title("FAQs"),
              S.documentTypeListItem("locationPage").title("Locations"),
            ]),
        ),

      S.listItem()
        .title("Blog")
        .id("blog")
        .child(
          S.list()
            .title("Blog")
            .items([
              S.listItem()
                .title("Blog index")
                .id("blogIndexPage")
                .child(
                  S.document()
                    .schemaType("blogIndexPage")
                    .documentId(SINGLETON_IDS.blogIndexPage),
                ),
              S.documentTypeListItem("blogCategory").title("Blog categories"),
              S.documentTypeListItem("blogPost").title("Blog posts"),
            ]),
        ),

      S.listItem()
        .title("Contact and legal")
        .id("contact-legal")
        .child(
          S.list()
            .title("Contact and legal")
            .items([
              S.listItem()
                .title("Contact page")
                .id("contactPage")
                .child(
                  S.document()
                    .schemaType("contactPage")
                    .documentId(SINGLETON_IDS.contactPage),
                ),
              S.documentTypeListItem("legalPage")
                .title("Privacy & Cookie Policies")
                .id("legal-pages"),
            ]),
        ),
    ]);
