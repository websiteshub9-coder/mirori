import { defineField, defineType } from "sanity";

import { webAddress } from "../../lib/link-rules";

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
      validation: (rule) => rule.required().warning("Choose a platform, so that the right icon is shown."),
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
      description: "The full address, e.g. https://www.instagram.com/yourname",
      validation: (rule) => [
        rule.required().warning("The icon stays hidden until you add the link."),
        webAddress(rule),
      ],
    }),
  ],
  preview: {
    select: { title: "platform", subtitle: "url" },
  },
});
