import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "object",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => [rule.required().warning("This person stays hidden until you add a name."), rule.max(80)],
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "mediaRef",
      description: "Optional. When uploaded, add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "role" },
  },
});
