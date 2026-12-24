import type { EnquiryInput } from "@/lib/validation/enquiry";
import {
  createEventId,
  deliverWebhook,
  getDestination,
  WEBHOOK_VERSION,
  type WebhookEnvelope,
  type WebhookResult,
} from "@/lib/webhooks/deliver";

/** Enough to follow up an enquiry. Everything else must be asked for by name. */
const DEFAULT_FIELDS = ["name", "email", "phone", "serviceInterest", "eventDate", "eventType"] as const;

const OPTIONAL_FIELDS = [
  "eventLocation",
  "venueName",
  "guestCount",
  "hireDuration",
  "budgetRange",
  "discoverySource",
  "equipmentSlug",
  "message",
  "privacyConsentAt",
] as const;

type EnquiryField = (typeof DEFAULT_FIELDS)[number] | (typeof OPTIONAL_FIELDS)[number];

export type EnquiryCreatedData = {
  reference: string;
  source: EnquiryInput["source"];
  enquiry: Partial<Pick<EnquiryInput, EnquiryField>>;
};

export type EnquiryCreatedPayload = {
  reference: string;
  occurredAt: string;
  enquiry: Pick<EnquiryInput, "source"> & Partial<Pick<EnquiryInput, EnquiryField>>;
};

function getEnquiryDestination() {
  return getDestination(process.env.MIRORI_ENQUIRY_WEBHOOK_URL);
}

export function isEnquiryWebhookConfigured(): boolean {
  return getEnquiryDestination() !== null;
}

/** MIRORI_ENQUIRY_WEBHOOK_FIELDS adds optional fields, e.g. "message,eventLocation". */
function getFields(): EnquiryField[] {
  const requested = (process.env.MIRORI_ENQUIRY_WEBHOOK_FIELDS ?? "").split(",").map((f) => f.trim());
  return [...DEFAULT_FIELDS, ...OPTIONAL_FIELDS.filter((field) => requested.includes(field))];
}

export function buildEnquiryCreatedEnvelope({
  reference,
  occurredAt,
  enquiry,
}: EnquiryCreatedPayload): WebhookEnvelope<EnquiryCreatedData> {
  const fields = getFields().filter((field) => enquiry[field] !== undefined && enquiry[field] !== "");
  return {
    id: createEventId("enquiry.created", reference),
    type: "enquiry.created",
    version: WEBHOOK_VERSION,
    occurredAt,
    data: {
      reference,
      source: enquiry.source,
      enquiry: Object.fromEntries(fields.map((field) => [field, enquiry[field]])),
    },
  };
}

/** Sends enquiry.created, or reports `not_configured`. The enquiry email never depends on it. */
export function dispatchEnquiryCreatedWebhook(payload: EnquiryCreatedPayload): Promise<WebhookResult> {
  return deliverWebhook(getEnquiryDestination(), buildEnquiryCreatedEnvelope(payload));
}
