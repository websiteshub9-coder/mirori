import {
  getEmailConfigProblems,
  getEnquiryFromEmail,
  getEnquiryReplyToEmail,
  getEnquiryToEmail,
  isEmailConfigured,
  sendEmail,
} from "@/lib/email";
import {
  buildEnquiryConfirmationEmail,
  buildEnquiryNotificationEmail,
} from "@/lib/email/templates";
import { createEnquiryReference } from "@/lib/enquiries/reference";
import type { EnquiryInput } from "@/lib/validation/enquiry";
import { dispatchEnquiryCreatedWebhook } from "@/lib/webhooks/dispatch";

export type DeliverEnquiryResult =
  | {
      ok: true;
      reference: string;
      webhook: { attempted: boolean; delivered: boolean; reason?: string };
      /** True only when Resend accepted the customer acknowledgement. */
      acknowledgementSent: boolean;
    }
  | {
      ok: false;
      code: "email_not_configured" | "email_failed";
      message: string;
    };

/**
 * Deliver an enquiry: business notification email (required), optional customer
 * confirmation, optional outbound webhook. Webhook failure does not fail the enquiry.
 */
export async function deliverEnquiry(
  enquiry: EnquiryInput,
): Promise<DeliverEnquiryResult> {
  if (!isEmailConfigured()) {
    console.error("[enquiry-email] not configured", { problems: getEmailConfigProblems() });
    return {
      ok: false,
      code: "email_not_configured",
      message: "Enquiry delivery is not configured.",
    };
  }

  const to = getEnquiryToEmail()!;
  const from = getEnquiryFromEmail()!;
  const reference = createEnquiryReference();
  const receivedAt = new Date().toISOString();
  const model = { reference, enquiry, receivedAt };

  const notification = buildEnquiryNotificationEmail(model);
  const notifyResult = await sendEmail({
    to,
    from,
    subject: notification.subject,
    text: notification.text,
    html: notification.html,
    replyTo: enquiry.email,
  });

  if (!notifyResult.sent) {
    return {
      ok: false,
      code: "email_failed",
      message: "Unable to deliver your enquiry right now. Please try again shortly.",
    };
  }

  // Customer confirmation is best-effort and only attempted when from address is set.
  const confirmation = buildEnquiryConfirmationEmail(model);
  const confirmResult = await sendEmail({
    to: enquiry.email,
    from,
    subject: confirmation.subject,
    text: confirmation.text,
    html: confirmation.html,
    replyTo: getEnquiryReplyToEmail(),
  });
  const acknowledgementSent = confirmResult.sent;

  const webhookResult = await dispatchEnquiryCreatedWebhook({
    reference,
    occurredAt: receivedAt,
    enquiry: {
      name: enquiry.name,
      firstName: enquiry.firstName,
      lastName: enquiry.lastName,
      email: enquiry.email,
      phone: enquiry.phone,
      eventDate: enquiry.eventDate,
      eventType: enquiry.eventType,
      eventLocation: enquiry.eventLocation,
      venueName: enquiry.venueName,
      guestCount: enquiry.guestCount,
      serviceInterest: enquiry.serviceInterest,
      hireDuration: enquiry.hireDuration,
      budgetRange: enquiry.budgetRange,
      discoverySource: enquiry.discoverySource,
      equipmentSlug: enquiry.equipmentSlug,
      message: enquiry.message,
      privacyConsent: enquiry.privacyConsent,
      privacyConsentAt: enquiry.privacyConsentAt,
      source: enquiry.source,
    },
  });

  const webhookAttempted =
    webhookResult.delivered ||
    ("code" in webhookResult && webhookResult.code !== "not_configured");

  return {
    ok: true,
    reference,
    webhook: {
      attempted: webhookAttempted,
      delivered: webhookResult.delivered,
      reason: webhookResult.delivered
        ? undefined
        : "reason" in webhookResult
          ? webhookResult.reason
          : undefined,
    },
    acknowledgementSent,
  };
}
