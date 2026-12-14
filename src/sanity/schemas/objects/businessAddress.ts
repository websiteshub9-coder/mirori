import { defineField, defineType } from "sanity";

export const businessAddress = defineType({
  name: "businessAddress",
  title: "Business address",
  type: "object",
  fields: [
    defineField({
      name: "line1",
      title: "Address line 1",
      type: "string",
      description: "Only use a real approved address. Leave empty if Mirori has no public office address.",
    }),
    defineField({ name: "line2", title: "Address line 2", type: "string" }),
    defineField({ name: "city", title: "City / town", type: "string" }),
    defineField({ name: "region", title: "County / region", type: "string" }),
    defineField({ name: "postalCode", title: "Postcode", type: "string" }),
    defineField({
      name: "country",
      title: "Country",
      type: "string",
      initialValue: "United Kingdom",
    }),
    defineField({
      name: "displayText",
      title: "Display text override",
      type: "string",
      description: "Optional single-line display (e.g. “Serving London, Manchester & UK-wide”).",
    }),
  ],
});
