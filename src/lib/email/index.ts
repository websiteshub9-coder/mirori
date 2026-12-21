/**
 * Email provider boundary.
 * Resend is the provider — swap implementations without changing callers.
 */

import { Resend } from "resend";

export type SendEmailInput = {
  to: string;
  from: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export type SendEmailResult =
  | { sent: true; providerId?: string }
  | { sent: false; reason: string; code: "not_configured" | "provider_error" };

export function getResendApiKey(): string | undefined {
  return (
    process.env.RESEND_API_KEY?.trim() ||
    process.env.EMAIL_API_KEY?.trim() ||
    undefined
  );
}

export function getEnquiryToEmail(): string | undefined {
  return process.env.ENQUIRY_TO_EMAIL?.trim() || undefined;
}

export function getEnquiryFromEmail(): string | undefined {
  return (
    process.env.ENQUIRY_FROM_EMAIL?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    undefined
  );
}

/**
 * Reply-To on the customer acknowledgement. Never taken from the request.
 * Falls back to the business inbox so replies reach Mirori.
 */
export function getEnquiryReplyToEmail(): string | undefined {
  return (
    process.env.RESEND_REPLY_TO_EMAIL?.trim() ||
    process.env.ENQUIRY_REPLY_TO_EMAIL?.trim() ||
    getEnquiryToEmail()
  );
}

export function isEmailConfigured(): boolean {
  return Boolean(getResendApiKey() && getEnquiryToEmail() && getEnquiryFromEmail());
}

/**
 * Send via Resend HTTP API when configured.
 * Does not simulate success when credentials are missing.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    return {
      sent: false,
      code: "not_configured",
      reason: "Email provider is not configured (RESEND_API_KEY).",
    };
  }

  if (!input.to || !input.from) {
    return {
      sent: false,
      code: "not_configured",
      reason: "Enquiry email addresses are not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: input.from,
      to: [input.to],
      subject: input.subject.replace(/[\r\n]+/g, " ").slice(0, 180),
      text: input.text,
      html: input.html,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });

    if (error || !data?.id) {
      return {
        sent: false,
        code: "provider_error",
        reason: "Email provider rejected the message.",
      };
    }

    return { sent: true, providerId: data.id };
  } catch {
    return {
      sent: false,
      code: "provider_error",
      reason: "Email provider request failed.",
    };
  }
}
