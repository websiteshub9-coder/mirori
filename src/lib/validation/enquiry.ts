import { z } from "zod";

import {
  DEFAULT_BUDGET_RANGES,
  DEFAULT_DISCOVERY_SOURCES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_HIRE_DURATIONS,
  DEFAULT_SERVICE_INTERESTS,
  optionValues,
} from "@/lib/enquiries/form-options";
import { CANONICAL_SERVICE_SLUGS } from "@/features/services/lib/service-slugs";

/**
 * Shared enquiry schema — website forms and authorized agent APIs must use
 * the same validation rules.
 */

const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) => {
      if (!value) return false;
      const digits = value.replace(/[^\d+]/g, "");
      return digits.length >= 7 && digits.length <= 20;
    },
    { message: "Enter a valid telephone number." },
  );

const optionalPhoneSchema = z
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

/** True only for a real calendar day. `Date.parse` would roll 2024-02-31 into March. */
export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return false;
  if (year < 2000 || year > 2100) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

const eventDateSchema = z
  .string()
  .trim()
  .max(40)
  .refine((value) => isCalendarDate(value), { message: "Enter a valid event date." });

const optionalEventDateSchema = z
  .string()
  .trim()
  .max(40)
  .optional()
  .refine((value) => !value || isCalendarDate(value), { message: "Enter a valid event date." });

const defaultServiceAllowlist = Array.from(
  new Set([
    ...optionValues(DEFAULT_SERVICE_INTERESTS),
    ...(CANONICAL_SERVICE_SLUGS as readonly string[]),
  ]),
);

export type EnquiryOptionAllowlists = {
  eventTypes: string[];
  serviceInterests: string[];
  hireDurations: string[];
  budgetRanges: string[];
  discoverySources: string[];
};

export const DEFAULT_ENQUIRY_ALLOWLISTS: EnquiryOptionAllowlists = {
  eventTypes: optionValues(DEFAULT_EVENT_TYPES),
  serviceInterests: defaultServiceAllowlist,
  hireDurations: optionValues(DEFAULT_HIRE_DURATIONS),
  budgetRanges: optionValues(DEFAULT_BUDGET_RANGES),
  discoverySources: optionValues(DEFAULT_DISCOVERY_SOURCES),
};

function optionalAllowed(
  allowlist: string[],
  message: string,
): z.ZodType<string | undefined> {
  return z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine((value) => !value || allowlist.includes(value), { message });
}

/**
 * Build enquiry schema. Pass CMS-derived allowlists when available.
 */
export function createEnquirySchema(
  allowlists: EnquiryOptionAllowlists = DEFAULT_ENQUIRY_ALLOWLISTS,
) {
  return z
    .object({
      name: z.string().trim().max(120).optional(),
      firstName: z.string().trim().max(60).optional(),
      lastName: z.string().trim().max(60).optional(),
      email: z
        .email("Please enter a valid email address.")
        .max(254)
        .refine((value) => !/[\r\n]/.test(value), { message: "Please enter a valid email address." }),
      phone: z.string().trim().max(40).optional(),
      eventDate: z.string().trim().max(40).optional(),
      eventType: optionalAllowed(allowlists.eventTypes, "Select a valid event type."),
      eventLocation: z.string().trim().max(200).optional(),
      venueName: z.string().trim().max(160).optional(),
      guestCount: guestCountSchema,
      serviceInterest: optionalAllowed(
        allowlists.serviceInterests,
        "Select a valid Mirori service.",
      ),
      hireDuration: optionalAllowed(
        allowlists.hireDurations,
        "Select a valid hire duration.",
      ),
      budgetRange: optionalAllowed(
        allowlists.budgetRanges,
        "Select a valid budget range.",
      ),
      discoverySource: optionalAllowed(
        allowlists.discoverySources,
        "Select a valid option.",
      ),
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
      message: z.string().trim().max(5000).optional(),
      privacyConsent: z.boolean().optional(),
      privacyConsentAt: z.string().trim().max(40).optional(),
      source: z.enum(["website", "api", "whatsapp"]).default("website"),
      turnstileToken: z.string().trim().max(2048).optional(),
      website: z.string().max(0).optional(),
      /** Milliseconds timestamp from the form. Used only as a fast-submit check. */
      formStartedAt: z.number().int().optional(),
      /** Contact-page mode: enforce expanded required fields. */
      formVariant: z.enum(["compact", "contact"]).optional(),
    })
    .superRefine((data, ctx) => {
      const isContact = data.formVariant === "contact" || data.privacyConsent === true;

      const composedName = [data.firstName?.trim(), data.lastName?.trim()]
        .filter(Boolean)
        .join(" ")
        .trim();
      const name = (data.name?.trim() || composedName).trim();

      if (!name || name.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: data.firstName !== undefined || data.lastName !== undefined ? ["firstName"] : ["name"],
          message: "Please enter your name.",
        });
      }

      if (isContact) {
        if (!data.firstName?.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["firstName"],
            message: "Please enter your first name.",
          });
        }
        if (!data.lastName?.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["lastName"],
            message: "Please enter your last name.",
          });
        }

        const phoneCheck = phoneSchema.safeParse(data.phone ?? "");
        if (!phoneCheck.success) {
          ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: phoneCheck.error.issues[0]?.message || "Enter a valid telephone number.",
          });
        }

        const dateCheck = eventDateSchema.safeParse(data.eventDate ?? "");
        if (!dateCheck.success) {
          ctx.addIssue({
            code: "custom",
            path: ["eventDate"],
            message: dateCheck.error.issues[0]?.message || "Enter a valid event date.",
          });
        }

        if (!data.eventType) {
          ctx.addIssue({
            code: "custom",
            path: ["eventType"],
            message: "Please select an event type.",
          });
        }

        if (!data.eventLocation?.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["eventLocation"],
            message: "Please enter an event location.",
          });
        }

        if (!data.serviceInterest) {
          ctx.addIssue({
            code: "custom",
            path: ["serviceInterest"],
            message: "Please select a service.",
          });
        }

        if (data.privacyConsent !== true) {
          ctx.addIssue({
            code: "custom",
            path: ["privacyConsent"],
            message: "Please agree to the privacy policy to continue.",
          });
        }
      } else {
        const phoneCheck = optionalPhoneSchema.safeParse(data.phone);
        if (!phoneCheck.success) {
          ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: phoneCheck.error.issues[0]?.message || "Enter a valid telephone number.",
          });
        }

        const dateCheck = optionalEventDateSchema.safeParse(data.eventDate);
        if (!dateCheck.success) {
          ctx.addIssue({
            code: "custom",
            path: ["eventDate"],
            message: dateCheck.error.issues[0]?.message || "Enter a valid event date.",
          });
        }

        const message = data.message?.trim() || "";
        if (message.length < 10) {
          ctx.addIssue({
            code: "custom",
            path: ["message"],
            message: "Please share a few details about your event.",
          });
        }
      }
    })
    .transform((data) => {
      const composedName = [data.firstName?.trim(), data.lastName?.trim()]
        .filter(Boolean)
        .join(" ")
        .trim();
      const name = (data.name?.trim() || composedName).trim();

      return {
        name,
        firstName: data.firstName?.trim() || undefined,
        lastName: data.lastName?.trim() || undefined,
        email: data.email,
        phone: data.phone?.trim() || undefined,
        eventDate: data.eventDate?.trim() || undefined,
        eventType: data.eventType,
        eventLocation: data.eventLocation?.trim() || undefined,
        venueName: data.venueName?.trim() || undefined,
        guestCount: data.guestCount,
        serviceInterest: data.serviceInterest,
        hireDuration: data.hireDuration,
        budgetRange: data.budgetRange,
        discoverySource: data.discoverySource,
        equipmentSlug: data.equipmentSlug,
        message: data.message?.trim() || "",
        privacyConsent: data.privacyConsent === true,
        privacyConsentAt:
          data.privacyConsent === true
            ? data.privacyConsentAt?.trim() || new Date().toISOString()
            : undefined,
        source: data.source,
        turnstileToken: data.turnstileToken,
        website: data.website,
        formVariant: data.formVariant,
        formStartedAt: data.formStartedAt,
      };
    });
}

/** Default schema used by API routes and tests. */
export const enquirySchema = createEnquirySchema();

export type EnquiryInput = z.infer<typeof enquirySchema>;

export type EnquiryFieldErrors = Partial<
  Record<keyof EnquiryInput | "form" | "turnstileToken" | "privacyConsent", string>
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
