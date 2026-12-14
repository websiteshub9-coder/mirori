import { defineField, defineType } from "sanity";

/**
 * Public analytics configuration references only.
 * Never store API secrets or measurement auth tokens in Sanity.
 */
export const analyticsConfig = defineType({
  name: "analyticsConfig",
  title: "Analytics configuration",
  type: "object",
  fields: [
    defineField({
      name: "enabled",
      title: "Enable analytics",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "provider",
      title: "Provider",
      type: "string",
      options: {
        list: [
          { title: "Google Analytics 4", value: "ga4" },
          { title: "None", value: "none" },
        ],
      },
      initialValue: "none",
    }),
    defineField({
      name: "measurementId",
      title: "GA4 measurement ID",
      type: "string",
      description: "Public measurement ID only (G-…). Prefer env var when possible.",
      hidden: ({ parent }) => parent?.provider !== "ga4",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { provider?: string; enabled?: boolean } | undefined;
          if (parent?.enabled && parent?.provider === "ga4" && !value?.trim()) {
            return "Measurement ID is required when GA4 is enabled.";
          }
          if (value && !/^G-[A-Z0-9]+$/i.test(value.trim())) {
            return "Expected a GA4 measurement ID like G-XXXXXXXX.";
          }
          return true;
        }),
    }),
    defineField({
      name: "anonymizeIp",
      title: "Anonymize IP",
      type: "boolean",
      initialValue: true,
    }),
  ],
});
