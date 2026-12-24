import { defineField, defineType } from "sanity";

export const whatsappPopup = defineType({
  name: "whatsappPopup",
  title: "WhatsApp message box",
  type: "object",
  description: "The small box that appears above the WhatsApp button. Empty fields use the standard wording.",
  fields: [
    defineField({
      name: "enabled",
      title: "Show the message box",
      type: "boolean",
      initialValue: true,
      description: "The round WhatsApp button stays visible either way.",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      placeholder: "Planning an event? Let’s make it memorable.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "message",
      title: "Message",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "buttonLabel",
      title: "Button label",
      type: "string",
      placeholder: "Chat with us on WhatsApp",
      validation: (rule) => rule.max(40),
    }),
  ],
});
