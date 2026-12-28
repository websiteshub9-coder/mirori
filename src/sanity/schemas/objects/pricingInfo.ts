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
      description: "On: customers see “Price on request”. Off: they see the amount below.",
    }),
    defineField({
      name: "price",
      title: "Price",
      type: "number",
      description:
        "Numbers only, without the £ sign, e.g. 85 or 12.50. Leave empty to show no amount.",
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
      description: "Optional. Leave empty to show the price above. Anything typed here is shown instead of it, e.g. “From £450”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "pricingExplanation",
      title: "Pricing explanation",
      type: "text",
      rows: 3,
      description: "Optional. Small text under the price, e.g. what it includes or leaves out.",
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
