import { escapeHtml } from "@/lib/email/escape";
import type { EnquiryInput } from "@/lib/validation/enquiry";

export type EnquiryEmailModel = {
  reference: string;
  enquiry: EnquiryInput;
  receivedAt: string;
};

function serviceLabel(slug: string | undefined): string {
  if (!slug) return "Not specified";
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function fieldRows(enquiry: EnquiryInput): Array<[string, string]> {
  return [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || "—"],
    ["Event date", enquiry.eventDate || "—"],
    ["Event type", serviceLabel(enquiry.eventType)],
    ["Event location", enquiry.eventLocation || "—"],
    ["Venue", enquiry.venueName || "—"],
    ["Service", serviceLabel(enquiry.serviceInterest)],
    ["Guest count", enquiry.guestCount != null ? String(enquiry.guestCount) : "—"],
    ["Hire duration", serviceLabel(enquiry.hireDuration)],
    ["Budget range", serviceLabel(enquiry.budgetRange)],
    ["How they found Mirori", serviceLabel(enquiry.discoverySource)],
    ["Equipment", enquiry.equipmentSlug || "—"],
    ["Message", enquiry.message || "—"],
    [
      "Privacy consent",
      enquiry.privacyConsent
        ? `Yes (${enquiry.privacyConsentAt || "timestamp unavailable"})`
        : "Not provided",
    ],
    ["Source", enquiry.source],
  ];
}

export function buildEnquiryNotificationEmail(model: EnquiryEmailModel): {
  subject: string;
  text: string;
  html: string;
} {
  const { reference, enquiry, receivedAt } = model;
  const rows = fieldRows(enquiry);

  const text = [
    `New Mirori enquiry — ${reference}`,
    `Received: ${receivedAt}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");

  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e8e2d6;color:#5c564c;font-size:13px;width:140px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e8e2d6;color:#0b1c2c;font-size:14px;white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#f7f3ea;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f3ea;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8e2d6;">
          <tr>
            <td style="background:#0b1c2c;padding:24px 28px;">
              <p style="margin:0;color:#40e0d0;letter-spacing:0.18em;font-size:12px;text-transform:uppercase;">Mirori</p>
              <h1 style="margin:8px 0 0;color:#f7f3ea;font-size:22px;font-weight:600;">New enquiry</h1>
              <p style="margin:8px 0 0;color:#b7e8ef;font-size:13px;">Reference ${escapeHtml(reference)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 16px 24px;">
              <p style="margin:16px 12px;color:#5c564c;font-size:13px;">Received ${escapeHtml(receivedAt)}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${htmlRows}</table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: `Mirori enquiry ${reference} — ${enquiry.name}`,
    text,
    html,
  };
}

export function buildEnquiryConfirmationEmail(model: EnquiryEmailModel): {
  subject: string;
  text: string;
  html: string;
} {
  const { reference, enquiry } = model;
  const text = [
    `Hi ${enquiry.name},`,
    "",
    "Thank you for contacting Mirori. We have received your enquiry.",
    "",
    `Your reference: ${reference}`,
    enquiry.serviceInterest ? `Service: ${serviceLabel(enquiry.serviceInterest)}` : "",
    enquiry.eventDate ? `Event date: ${enquiry.eventDate}` : "",
    enquiry.eventLocation ? `Location: ${enquiry.eventLocation}` : "",
    enquiry.guestCount != null ? `Guests: ${enquiry.guestCount}` : "",
    "",
    "The Mirori team will review your enquiry and respond.",
    "Reply to this email if you need to add anything.",
    "",
    "— Mirori",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#f7f3ea;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f3ea;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8e2d6;">
          <tr>
            <td style="background:#0b1c2c;padding:24px 28px;">
              <p style="margin:0;color:#40e0d0;letter-spacing:0.18em;font-size:12px;text-transform:uppercase;">Mirori</p>
              <h1 style="margin:8px 0 0;color:#f7f3ea;font-size:22px;font-weight:600;">Enquiry received</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;color:#0b1c2c;font-size:15px;line-height:1.6;">
              <p style="margin:0;">Hi ${escapeHtml(enquiry.name)},</p>
              <p style="margin:16px 0 0;">Thank you for contacting Mirori. We have received your enquiry.</p>
              <p style="margin:16px 0 0;"><strong>Your reference:</strong> ${escapeHtml(reference)}</p>
              ${
                enquiry.serviceInterest
                  ? `<p style="margin:12px 0 0;"><strong>Service:</strong> ${escapeHtml(serviceLabel(enquiry.serviceInterest))}</p>`
                  : ""
              }
              ${
                enquiry.eventDate
                  ? `<p style="margin:8px 0 0;"><strong>Event date:</strong> ${escapeHtml(enquiry.eventDate)}</p>`
                  : ""
              }
              ${
                enquiry.eventLocation
                  ? `<p style="margin:8px 0 0;"><strong>Location:</strong> ${escapeHtml(enquiry.eventLocation)}</p>`
                  : ""
              }
              <p style="margin:16px 0 0;">The Mirori team will review your enquiry and respond. Reply to this email if you need to add anything.</p>
              <p style="margin:24px 0 0;color:#5c564c;font-size:13px;">— Mirori</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: `We received your Mirori enquiry (${reference})`,
    text,
    html,
  };
}
