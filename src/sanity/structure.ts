import type { StructureBuilder, StructureResolver } from "sanity/structure";

import { SINGLETON_IDS, type SingletonType } from "./lib/singletons";

/** A page that exists once. Its document ID is fixed (see SINGLETON_IDS). */
function singlePage(S: StructureBuilder, type: SingletonType, title: string) {
  return S.listItem()
    .title(title)
    .id(type)
    .child(S.document().schemaType(type).documentId(SINGLETON_IDS[type]).title(title));
}

function approvalList(
  S: StructureBuilder,
  type: "galleryItem" | "testimonial",
  id: string,
  title: string,
  filter: string,
) {
  return S.listItem()
    .title(title)
    .id(id)
    .child(
      S.documentList()
        .title(title)
        .schemaType(type)
        .apiVersion("2025-01-01")
        .filter(`_type == $type && ${filter}`)
        .params({ type }),
    );
}

const WAITING = `approvalStatus != "approved" && approvalStatus != "rejected"`;

/** Studio navigation, grouped by what the business owner wants to update. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Your website")
    .items([
      S.divider().title("Website"),
      singlePage(S, "homepage", "Homepage"),
      singlePage(S, "siteSettings", "Website settings"),
      singlePage(S, "navigation", "Top menu"),
      singlePage(S, "footer", "Footer"),

      S.divider().title("Services"),
      S.documentTypeListItem("service").title("All services"),

      S.divider().title("Content"),
      S.listItem()
        .title("Gallery")
        .id("gallery")
        .child(
          S.list()
            .title("Gallery")
            .items([
              S.documentTypeListItem("galleryItem").title("All photos"),
              approvalList(
                S,
                "galleryItem",
                "gallery-waiting",
                "Photos not on the website yet",
                WAITING,
              ),
              S.documentTypeListItem("galleryCategory").title("Categories"),
              S.divider(),
              singlePage(S, "galleryPage", "Gallery page text"),
            ]),
        ),
      S.listItem()
        .title("Equipment")
        .id("equipment")
        .child(
          S.list()
            .title("Equipment")
            .items([
              S.documentTypeListItem("equipmentItem").title("All equipment"),
              S.documentTypeListItem("equipmentCategory").title("Categories"),
              S.divider(),
              singlePage(S, "equipmentCataloguePage", "Equipment page text"),
            ]),
        ),
      S.listItem()
        .title("Blog")
        .id("blog")
        .child(
          S.list()
            .title("Blog")
            .items([
              S.documentTypeListItem("blogPost").title("All articles"),
              S.documentTypeListItem("blogCategory").title("Categories"),
              S.divider(),
              singlePage(S, "blogIndexPage", "Blog page text"),
            ]),
        ),
      S.documentTypeListItem("offer").title("Offers"),
      S.listItem()
        .title("Reviews")
        .id("reviews")
        .child(
          S.list()
            .title("Reviews")
            .items([
              S.documentTypeListItem("testimonial").title("All reviews"),
              approvalList(
                S,
                "testimonial",
                "reviews-waiting",
                "Reviews not on the website yet",
                WAITING,
              ),
              S.divider(),
              singlePage(S, "reviewsPage", "Reviews page text"),
            ]),
        ),
      S.listItem()
        .title("FAQs")
        .id("faqs")
        .child(
          S.list()
            .title("FAQs")
            .items([
              S.documentTypeListItem("faq").title("All questions"),
              S.divider(),
              singlePage(S, "faqPage", "FAQ page text"),
            ]),
        ),

      S.divider().title("Company"),
      singlePage(S, "aboutPage", "About Mirori"),
      S.documentTypeListItem("locationPage").title("Locations"),

      S.divider().title("Enquiries and policies"),
      singlePage(S, "contactPage", "Contact page and enquiry form"),
      S.documentTypeListItem("legalPage").title("Privacy and cookie policies"),
    ]);
