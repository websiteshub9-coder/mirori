import { escapeHtml } from "@/lib/email/escape";
import {
  DEFAULT_BUDGET_RANGES,
  DEFAULT_DISCOVERY_SOURCES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_HIRE_DURATIONS,
  DEFAULT_SERVICE_INTERESTS,
  type EnquiryOption,
} from "@/lib/enquiries/form-options";
import type { EnquiryInput } from "@/lib/validation/enquiry";

export type EnquiryEmailModel = {
  reference: string;
  enquiry: EnquiryInput;
  /** ISO timestamp of the submission. */
  receivedAt: string;
};

type EmailContent = { subject: string; text: string; html: string };
type Row = [label: string, value: string];

const HEADING_FONT = "Verdana,Geneva,sans-serif";
const BODY_FONT = "Arial,Helvetica,sans-serif";

/** Label shown on the form. Options added in the CMS fall back to a tidied value. */
function optionLabel(value: string | undefined, options: EnquiryOption[]): string {
  if (!value) return "Not specified";
  const known = options.find((option) => option.value === value);
  if (known) return known.label;
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatEventDate(value: string | undefined): string {
  if (!value) return "Not specified";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" }).format(date);
}

/** UK local time, so the team does not have to convert from UTC. */
function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
    timeZoneName: "short",
  }).format(date);
}

function fieldRows(enquiry: EnquiryInput): Row[] {
  return [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || "Not specified"],
    ["Service", optionLabel(enquiry.serviceInterest, DEFAULT_SERVICE_INTERESTS)],
    ["Equipment", enquiry.equipmentSlug || "Not specified"],
    ["Event type", optionLabel(enquiry.eventType, DEFAULT_EVENT_TYPES)],
    ["Event date", formatEventDate(enquiry.eventDate)],
    ["Event location", enquiry.eventLocation || "Not specified"],
    ["Venue", enquiry.venueName || "Not specified"],
    ["Guest count", enquiry.guestCount != null ? String(enquiry.guestCount) : "Not specified"],
    ["Hire duration", optionLabel(enquiry.hireDuration, DEFAULT_HIRE_DURATIONS)],
    ["Budget range", optionLabel(enquiry.budgetRange, DEFAULT_BUDGET_RANGES)],
    ["How they found Mirori", optionLabel(enquiry.discoverySource, DEFAULT_DISCOVERY_SOURCES)],
    ["Message", enquiry.message || "No message"],
    [
      "Privacy consent",
      enquiry.privacyConsent
        ? `Yes (${enquiry.privacyConsentAt ? formatTimestamp(enquiry.privacyConsentAt) : "time not recorded"})`
        : "Not provided",
    ],
  ];
}

function textRows(rows: Row[]): string[] {
  return rows.map(([label, value]) => `${label}: ${value}`);
}

/** Every label and value is escaped here, so callers can pass visitor input as it is. */
function htmlTable(rows: Row[]): string {
  const cell = "padding:10px 12px;border-bottom:1px solid #dce8f2;vertical-align:top;";
  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="${cell}color:#52647d;font-size:13px;line-height:1.5;width:34%;">${escapeHtml(label)}</td><td style="${cell}color:#10264b;font-size:14px;line-height:1.5;white-space:pre-wrap;word-break:break-word;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${body}</table>`;
}

/** Shared Mirori frame. `heading` is escaped; `bodyHtml` must already be safe. */
function emailLayout({
  heading,
  reference,
  bodyHtml,
}: {
  heading: string;
  reference: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f0f9fc;font-family:${BODY_FONT};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0f9fc;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #dce8f2;">
          <tr>
            <td style="background:#10264b;padding:24px;border-top:4px solid #40e0d0;">
              <p style="margin:0;color:#40e0d0;font-size:16px;font-weight:700;">Mirori</p>
              <h1 style="margin:8px 0 0;color:#ffffff;font-family:${HEADING_FONT};font-size:22px;line-height:1.3;font-weight:400;">${escapeHtml(heading)}</h1>
              <p style="margin:8px 0 0;color:#dce8f2;font-size:13px;">Reference ${escapeHtml(reference)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 12px 24px;color:#10264b;font-size:15px;line-height:1.6;">${bodyHtml}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildEnquiryNotificationEmail(model: EnquiryEmailModel): EmailContent {
  const { reference, enquiry, receivedAt } = model;
  const received = formatTimestamp(receivedAt);
  const rows: Row[] = [...fieldRows(enquiry), ["Source", enquiry.source]];
  const replyNote = `Reply to this email to answer ${enquiry.name} at ${enquiry.email}.`;

  return {
    subject: `Mirori enquiry ${reference} — ${enquiry.name}`,
    text: [
      `New Mirori enquiry: ${reference}`,
      `Received: ${received}`,
      "",
      ...textRows(rows),
      "",
      replyNote,
    ].join("\n"),
    html: emailLayout({
      heading: "New enquiry",
      reference,
      bodyHtml: `<p style="margin:0 12px 12px;color:#52647d;font-size:13px;">Received ${escapeHtml(received)}</p>${htmlTable(rows)}<p style="margin:20px 12px 0;font-size:14px;">${escapeHtml(replyNote)}</p>`,
    }),
  };
}

export function buildEnquiryConfirmationEmail(model: EnquiryEmailModel): EmailContent {
  const { reference, enquiry } = model;
  const rows = fieldRows(enquiry);
  const greeting = `Hi ${enquiry.name},`;
  const thanks = "Thank you for contacting Mirori. We have received your enquiry.";
  const next =
    "The Mirori team will review your enquiry and respond. Reply to this email if you need to add anything.";

  return {
    subject: `We received your Mirori enquiry (${reference})`,
    text: [
      greeting,
      "",
      thanks,
      "",
      `Your reference: ${reference}`,
      "",
      ...textRows(rows),
      "",
      next,
      "",
      "Mirori",
    ].join("\n"),
    html: emailLayout({
      heading: "Enquiry received",
      reference,
      bodyHtml: `<p style="margin:0 12px;">${escapeHtml(greeting)}</p><p style="margin:12px 12px 16px;">${thanks}</p>${htmlTable(rows)}<p style="margin:20px 12px 0;">${next}</p><p style="margin:20px 12px 0;">Mirori</p>`,
    }),
  };
}
