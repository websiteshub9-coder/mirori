import { defineArrayMember, defineField, defineType } from "sanity";

import { pageSectionMembers } from "../sections";

/**
 * Homepage singleton with a discriminated section array.
 * Frontend renders by `_type` via the section registry — never free-form component names.
 */
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  groups: [
    { name: "content", title: "Page content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Studio label",
      type: "string",
      initialValue: "Mirori Homepage",
      group: "content",
      validation: (rule) => rule.max(80),
      description:
        "Shown in Sanity Studio only (e.g. Mirori Homepage). Not the public hero heading.",
    }),
    defineField({
      name: "sections",
      title: "Homepage sections",
      type: "array",
      group: "content",
      of: pageSectionMembers.map((member) => defineArrayMember(member)),
      description:
        "Live layout order: Primary service panels (includes marquee) → Brand intro (typewriter) → Orbit → Gallery → Why Mirori → Testimonials → Enquiry. The website enforces this order even if Studio order drifts. Keep the optional Hero collage hidden unless you intentionally want it on the page.",
      validation: (rule) =>
        rule.custom((sections) => {
          if (!Array.isArray(sections) || sections.length === 0) {
            return "Add at least the primary service panels section.";
          }
          const types = sections
            .map((section) =>
              section && typeof section === "object" && "_type" in section
                ? String((section as { _type?: string })._type)
                : "",
            )
            .filter(Boolean);
          if (!types.includes("servicesOverviewSection")) {
            return "Add a Primary service panels section — it must appear on the homepage.";
          }
          return true;
        }),
    }),
    defineField({
      name: "seo",
      title: "Search & social SEO",
      type: "seo",
      group: "seo",
      description: "Title, description and Open Graph fields for the homepage.",
    }),
  ],
  preview: {
    select: { title: "title", sections: "sections" },
    prepare({ title, sections }) {
      const count = Array.isArray(sections) ? sections.length : 0;
      return {
        title: title || "Mirori Homepage",
        subtitle: count ? `${count} sections` : "No sections yet",
      };
    },
  },
});
