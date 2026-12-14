/**
 * Cloudflare Turnstile server verification.
 *
 * Development: when Turnstile keys are absent and NODE_ENV !== "production",
 * verification is skipped (documented bypass for local UX).
 *
 * Production: missing TURNSTILE_SECRET_KEY fails closed for website submissions
 * that require spam protection — callers must treat not_configured as a hard error.
 */

export type TurnstileVerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: "missing_token" | "invalid_token" | "not_configured" | "provider_error";
      message: string;
    };

export function getTurnstileSiteKey(): string | undefined {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined;
}

export function getTurnstileSecretKey(): string | undefined {
  return process.env.TURNSTILE_SECRET_KEY?.trim() || undefined;
}

export function isTurnstileConfigured(): boolean {
  return Boolean(getTurnstileSiteKey() && getTurnstileSecretKey());
}

export function isTurnstileDevBypassAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && !isTurnstileConfigured();
}

export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null,
): Promise<TurnstileVerifyResult> {
  if (isTurnstileDevBypassAllowed()) {
    return { ok: true };
  }

  const secret = getTurnstileSecretKey();
  if (!secret) {
    return {
      ok: false,
      code: "not_configured",
      message: "Spam protection is not configured.",
    };
  }

  if (!token?.trim()) {
    return {
      ok: false,
      code: "missing_token",
      message: "Complete the spam protection challenge.",
    };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token.trim());
    if (remoteIp) body.set("remoteip", remoteIp);

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      return {
        ok: false,
        code: "provider_error",
        message: "Spam protection verification failed.",
      };
    }

    const data = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };

    if (!data.success) {
      return {
        ok: false,
        code: "invalid_token",
        message: "Spam protection challenge failed. Please try again.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      code: "provider_error",
      message: "Spam protection verification failed.",
    };
  }
}
