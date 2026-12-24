import { defineField, defineType } from "sanity";

import { isValidAbsoluteUrl } from "../../lib/validation";

export const socialLink = defineType({
  name: "socialLink",
  title: "Social link",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      title: "Platform",
      type: "string",
      options: {
        list: [
          { title: "Instagram", value: "instagram" },
          { title: "Facebook", value: "facebook" },
          { title: "TikTok", value: "tiktok" },
          { title: "LinkedIn", value: "linkedin" },
          { title: "YouTube", value: "youtube" },
          { title: "X / Twitter", value: "x" },
          { title: "Other", value: "other" },
        ],
      },
      validation: (rule) => rule.required().error("Choose a platform."),
    }),
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      description: "Optional display label. Defaults to platform name.",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "url",
      title: "Link to your profile",
      type: "url",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!isValidAbsoluteUrl(typeof value === "string" ? value : null)) {
            return "Enter a valid https URL.";
          }
          return true;
        }),
    }),
  ],
  preview: {
    select: { title: "platform", subtitle: "url" },
  },
});
