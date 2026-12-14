/**
 * Email provider boundary.
 * Resend is the initial provider — swap implementations without changing callers.
 */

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
  return process.env.ENQUIRY_FROM_EMAIL?.trim() || undefined;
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
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: input.from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        html: input.html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      // Do not log response body — may contain sensitive provider details.
      return {
        sent: false,
        code: "provider_error",
        reason: `Email provider returned HTTP ${response.status}.`,
      };
    }

    const data = (await response.json().catch(() => null)) as { id?: string } | null;
    return { sent: true, providerId: data?.id };
  } catch {
    return {
      sent: false,
      code: "provider_error",
      reason: "Email provider request failed.",
    };
  }
}
