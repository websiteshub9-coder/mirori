import { defineField, defineType } from "sanity";

export const cookieConsent = defineType({
  name: "cookieConsent",
  title: "Cookie consent",
  type: "object",
  description:
    "The wording of the cookie banner. Changing it never resets the choices visitors already made. Empty fields use the standard wording.",
  fields: [
    defineField({
      name: "enabled",
      title: "Show cookie consent banner",
      type: "boolean",
      initialValue: true,
      description:
        "Keep this on. When it is off, nobody can agree to analytics, so Google Analytics stays off too.",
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
      title: "Preferences button label",
      description: "Used in the banner and at the bottom of every page.",
      type: "string",
      initialValue: "Manage preferences",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "policyLink",
      title: "Cookie Policy link",
      type: "link",
      description: "Only the label is used. The link always opens your Cookie Policy page.",
    }),
    defineField({
      name: "privacyLinkLabel",
      title: "Privacy Policy link label",
      type: "string",
      placeholder: "Privacy Policy",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "preferencesTitle",
      title: "Preferences window: title",
      type: "string",
      placeholder: "Cookie preferences",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "necessaryDescription",
      title: "Preferences window: necessary cookies",
      type: "text",
      rows: 2,
      description: "Explain what these cookies do. Visitors cannot switch them off.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "analyticsDescription",
      title: "Preferences window: analytics cookies",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "marketingDescription",
      title: "Preferences window: marketing cookies",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "saveLabel",
      title: "Preferences window: save button label",
      type: "string",
      placeholder: "Save preferences",
      validation: (rule) => rule.max(40),
    }),
  ],
});
