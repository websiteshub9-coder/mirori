import { defineField, defineType } from "sanity";

export const cookieConsent = defineType({
  name: "cookieConsent",
  title: "Cookie consent",
  type: "object",
  fields: [
    defineField({
      name: "enabled",
      title: "Show cookie consent banner",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "title",
      title: "Banner title",
      type: "string",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "message",
      title: "Banner message",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "acceptLabel",
      title: "Accept button label",
      type: "string",
      initialValue: "Accept",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "declineLabel",
      title: "Decline button label",
      type: "string",
      initialValue: "Decline",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "manageLabel",
      title: "Manage preferences label",
      type: "string",
      initialValue: "Manage preferences",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "policyLink",
      title: "Cookie policy link",
      type: "link",
    }),
  ],
});
