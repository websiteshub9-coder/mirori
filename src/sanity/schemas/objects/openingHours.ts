import { defineField, defineType } from "sanity";

export const openingHours = defineType({
  name: "openingHours",
  title: "Opening hours",
  type: "object",
  fields: [
    defineField({
      name: "day",
      title: "Day",
      type: "string",
      options: {
        list: [
          { title: "Monday", value: "monday" },
          { title: "Tuesday", value: "tuesday" },
          { title: "Wednesday", value: "wednesday" },
          { title: "Thursday", value: "thursday" },
          { title: "Friday", value: "friday" },
          { title: "Saturday", value: "saturday" },
          { title: "Sunday", value: "sunday" },
        ],
      },
      validation: (rule) => rule.required().warning("Choose a day, or this line is not used."),
    }),
    defineField({
      name: "closed",
      title: "Closed",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "opensAt",
      title: "Opens at",
      type: "string",
      description: "24h format, e.g. 09:00",
      hidden: ({ parent }) => Boolean(parent?.closed),
    }),
    defineField({
      name: "closesAt",
      title: "Closes at",
      type: "string",
      description: "24h format, e.g. 18:00",
      hidden: ({ parent }) => Boolean(parent?.closed),
    }),
    defineField({
      name: "note",
      title: "Note",
      type: "string",
      description: "Optional (e.g. by appointment).",
    }),
  ],
  preview: {
    select: { title: "day", closed: "closed", opensAt: "opensAt", closesAt: "closesAt" },
    prepare({ title, closed, opensAt, closesAt }) {
      return {
        title: title ? title.charAt(0).toUpperCase() + title.slice(1) : "Hours",
        subtitle: closed
          ? "Closed"
          : [opensAt, closesAt].filter(Boolean).join(" – ") || "Hours TBC",
      };
    },
  },
});
