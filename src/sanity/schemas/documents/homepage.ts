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
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      initialValue: "Mirori Homepage",
      group: "content",
      validation: (rule) => rule.max(80),
      description: "Only you see this. It does not appear on the website.",
    }),
    defineField({
      name: "sections",
      title: "Homepage sections",
      type: "array",
      group: "content",
      of: pageSectionMembers.map((member) => defineArrayMember(member)),
      description:
        "Click a section to edit its text, images and buttons. Use “Show on website” to hide one. The website always shows them in this order: service panels, brand introduction, rotating experiences, gallery, why Mirori, reviews, enquiry form.",
      validation: (rule) =>
        rule.custom((sections) => {
          if (!Array.isArray(sections) || sections.length === 0) {
            return "Add the “Service panels at the top” section. The homepage needs it.";
          }
          const types = sections
            .map((section) =>
              section && typeof section === "object" && "_type" in section
                ? String((section as { _type?: string })._type)
                : "",
            )
            .filter(Boolean);
          if (!types.includes("servicesOverviewSection")) {
            return "Add the “Service panels at the top” section. The homepage needs it.";
          }
          return true;
        }).error(),
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
      description: "How the homepage appears in Google and on social media.",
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
