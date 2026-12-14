import { z } from "zod";

import { CANONICAL_SERVICE_SLUGS } from "@/features/services/lib/service-slugs";

/**
 * Shared enquiry schema — website forms and authorized agent APIs must use
 * the same validation rules.
 */

const serviceSlugSchema = z
  .string()
  .trim()
  .max(120)
  .optional()
  .refine(
    (value) => !value || (CANONICAL_SERVICE_SLUGS as readonly string[]).includes(value),
    { message: "Select a valid Mirori service." },
  );

const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .optional()
  .refine(
    (value) => {
      if (!value) return true;
      const digits = value.replace(/[^\d+]/g, "");
      return digits.length >= 7 && digits.length <= 20;
    },
    { message: "Enter a valid telephone number." },
  );

const guestCountSchema = z
  .union([z.string().trim(), z.number().int()])
  .optional()
  .transform((value, ctx) => {
    if (value === undefined || value === null || value === "") return undefined;
    const n = typeof value === "number" ? value : Number.parseInt(String(value), 10);
    if (!Number.isFinite(n) || n < 1 || n > 100_000) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a reasonable guest count.",
      });
      return z.NEVER;
    }
    return n;
  });

const eventDateSchema = z
  .string()
  .trim()
  .max(40)
  .optional()
  .refine(
    (value) => {
      if (!value) return true;
      // Accept ISO date (YYYY-MM-DD) from <input type="date">
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(parsed.getTime());
    },
    { message: "Enter a valid event date." },
  );

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.email("Please enter a valid email address.").max(254),
  phone: phoneSchema,
  eventDate: eventDateSchema,
  eventLocation: z.string().trim().max(200).optional(),
  guestCount: guestCountSchema,
  serviceInterest: serviceSlugSchema,
  equipmentSlug: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine(
      (value) => !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value),
      { message: "Invalid equipment identifier." },
    ),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details about your event.")
    .max(5000),
  source: z.enum(["website", "api", "whatsapp"]).default("website"),
  /** Cloudflare Turnstile token from the website form (optional when not configured). */
  turnstileToken: z.string().trim().max(2048).optional(),
  /** Honeypot — must be empty when present. */
  website: z.string().max(0).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryFieldErrors = Partial<
  Record<keyof EnquiryInput | "form" | "turnstileToken", string>
>;

export function formatEnquiryZodErrors(
  error: z.ZodError,
): EnquiryFieldErrors {
  const fieldErrors: EnquiryFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key as keyof EnquiryFieldErrors]) {
      fieldErrors[key as keyof EnquiryFieldErrors] = issue.message;
    }
  }
  return fieldErrors;
}
