/**
 * Email provider boundary.
 * Resend is the provider — swap implementations without changing callers.
 */

import { Resend } from "resend";

/** The only domain verified in Resend for Mirori. Other sender domains are refused. */
export const ENQUIRY_SENDER_DOMAIN = "mirori.co.uk";

/** Upper bound for one Resend request. There is no automatic retry, so it cannot send twice. */
const SEND_TIMEOUT_MS = 10_000;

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

/** Bare address from `name@host` or `Display Name <name@host>`; null when malformed. */
export function parseEmailAddress(value: string | undefined): string | null {
  if (!value || /[\r\n]/.test(value)) return null;
  const match = value.trim().match(/^(?:[^<>]*<([^<>]+)>|([^<>]+))$/);
  const address = (match?.[1] ?? match?.[2])?.trim();
  if (!address || !/^[^\s@,;"]+@[^\s@,;"]+\.[^\s@,;".]+$/.test(address)) return null;
  return address.toLowerCase();
}

/**
 * Problems with the enquiry email settings, by variable name only.
 * Never includes a configured value, so the result is safe to log.
 */
export function getEmailConfigProblems(): string[] {
  const problems: string[] = [];
  if (!getResendApiKey()) problems.push("RESEND_API_KEY is missing");

  const to = getEnquiryToEmail();
  if (!to) problems.push("ENQUIRY_TO_EMAIL is missing");
  else if (!parseEmailAddress(to)) problems.push("ENQUIRY_TO_EMAIL is not a valid address");

  const from = getEnquiryFromEmail();
  const sender = parseEmailAddress(from);
  if (!from) problems.push("ENQUIRY_FROM_EMAIL is missing");
  else if (!sender) problems.push("ENQUIRY_FROM_EMAIL is not a valid address");
  else if (!sender.endsWith(`@${ENQUIRY_SENDER_DOMAIN}`)) {
    problems.push(`ENQUIRY_FROM_EMAIL is not on the verified ${ENQUIRY_SENDER_DOMAIN} domain`);
  }
  return problems;
}

export function isEmailConfigured(): boolean {
  return getEmailConfigProblems().length === 0;
}

/** Provider error names are fixed identifiers. Messages can contain addresses, so they stay out. */
function logSendFailure(errorName: string, statusCode?: number | null) {
  console.error("[enquiry-email] send failed", { error: errorName, status: statusCode ?? null });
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
    const { data, error } = await resend.emails.send(
      {
        from: input.from,
        to: [input.to],
        subject: input.subject.replace(/[\r\n]+/g, " ").slice(0, 180),
        text: input.text,
        html: input.html,
        ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      },
      { signal: AbortSignal.timeout(SEND_TIMEOUT_MS) },
    );

    if (error || !data?.id) {
      logSendFailure(error?.name ?? "missing_message_id", error?.statusCode);
      return {
        sent: false,
        code: "provider_error",
        reason: "Email provider rejected the message.",
      };
    }

    return { sent: true, providerId: data.id };
  } catch (error) {
    logSendFailure(error instanceof Error ? error.name : "unknown_error");
    return {
      sent: false,
      code: "provider_error",
      reason: "Email provider request failed.",
    };
  }
}
