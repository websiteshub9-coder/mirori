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
import { runAfterResponse } from "@/lib/webhooks/after-response";
import { dispatchEnquiryCreatedWebhook } from "@/lib/webhooks/dispatch";

export type DeliverEnquiryResult =
  | {
      ok: true;
      reference: string;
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
 * confirmation, then an optional outbound webhook after the visitor has their answer.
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

  runAfterResponse(() =>
    dispatchEnquiryCreatedWebhook({ reference, occurredAt: receivedAt, enquiry }),
  );

  return { ok: true, reference, acknowledgementSent };
}
