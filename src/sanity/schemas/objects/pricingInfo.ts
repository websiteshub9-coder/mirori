import { defineField, defineType } from "sanity";

import { validatePricing } from "../../lib/validation";

/**
 * Editable pricing block. Leave empty until Mirori approves real prices.
 * Never invent prices in code or seed content.
 */
export const pricingInfo = defineType({
  name: "pricingInfo",
  title: "Pricing",
  type: "object",
  fields: [
    defineField({
      name: "priceOnRequest",
      title: "Price on request",
      type: "boolean",
      initialValue: false,
      description: "Switch on to show “Price on request” instead of an amount.",
    }),
    defineField({
      name: "price",
      title: "Starting price",
      type: "number",
      description:
        "Optional. Leave empty to show no amount.",
      hidden: ({ parent }) => Boolean(parent?.priceOnRequest),
      validation: (rule) => rule.min(0).error("A price cannot be below zero."),
    }),
    defineField({
      name: "currency",
      title: "Currency",
      type: "string",
      initialValue: "GBP",
      options: {
        list: [
          { title: "GBP (£)", value: "GBP" },
          { title: "EUR (€)", value: "EUR" },
          { title: "USD ($)", value: "USD" },
        ],
      },
      hidden: ({ parent }) => Boolean(parent?.priceOnRequest),
    }),
    defineField({
      name: "priceLabel",
      title: "Price label",
      type: "string",
      description: "Optional. Shown instead of the amount, e.g. “From £450”. Leave empty to show the amount itself.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "pricingExplanation",
      title: "Pricing explanation",
      type: "text",
      rows: 3,
      description: "Optional. What the price includes or leaves out.",
      validation: (rule) => rule.max(400),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      if (!value || typeof value !== "object") return true;
      return validatePricing(
        value as {
          priceOnRequest?: boolean;
          price?: number;
          priceLabel?: string;
        },
      );
    }),
});
