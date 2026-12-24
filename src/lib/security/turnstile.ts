/**
 * Cloudflare Turnstile server verification (Siteverify).
 *
 * There is no bypass: without a secret key, a valid token and an answer from Cloudflare,
 * the submission is refused in every environment. For local work without real keys, use
 * Cloudflare's published test keys (see .env.example).
 */

export type TurnstileVerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: "missing_token" | "invalid_token" | "not_configured" | "provider_error";
      message: string;
    };

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Cloudflare's test secrets, e.g. 1x000…AA. They accept a fixed public token. */
const TEST_SECRET = /^[123]x0{20,}AA$/;

const NOT_CONFIGURED: TurnstileVerifyResult = {
  ok: false,
  code: "not_configured",
  message:
    "Our online form is temporarily unavailable. Please contact Mirori by phone or WhatsApp instead.",
};

const PROVIDER_ERROR: TurnstileVerifyResult = {
  ok: false,
  code: "provider_error",
  message: "We could not complete the spam check just now. Please try again in a moment.",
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

/** Logs fixed reason codes only, never the secret, the token or the visitor's IP. */
function logProblem(reason: string, codes: string[] = []) {
  console.error("[turnstile] verification unavailable", { reason, codes });
}

export async function verifyTurnstileToken(
  token: string | undefined | null,
  remoteIp?: string | null,
): Promise<TurnstileVerifyResult> {
  const secret = getTurnstileSecretKey();
  if (!secret) {
    logProblem("TURNSTILE_SECRET_KEY is missing");
    return NOT_CONFIGURED;
  }
  if (process.env.NODE_ENV === "production" && TEST_SECRET.test(secret)) {
    logProblem("TURNSTILE_SECRET_KEY is a Cloudflare test key");
    return NOT_CONFIGURED;
  }

  if (!token?.trim()) {
    return {
      ok: false,
      code: "missing_token",
      message: "Please complete the spam protection check, then send your enquiry again.",
    };
  }

  try {
    const body = new URLSearchParams({ secret, response: token.trim() });
    if (remoteIp) body.set("remoteip", remoteIp);

    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    // Cloudflare can send error codes with a 4xx status, so read the body either way.
    const data = (await response.json().catch(() => null)) as {
      success?: boolean;
      "error-codes"?: string[];
    } | null;

    if (response.ok && data?.success === true) return { ok: true };

    const codes = data?.["error-codes"] ?? [];
    if (codes.some((code) => code.endsWith("-input-secret"))) {
      logProblem("Cloudflare rejected TURNSTILE_SECRET_KEY", codes);
      return NOT_CONFIGURED;
    }
    if (codes.some((code) => code.endsWith("-input-response") || code === "timeout-or-duplicate")) {
      return {
        ok: false,
        code: "invalid_token",
        message: "The spam check expired or did not pass. Please complete it again and resend.",
      };
    }
    logProblem(`Siteverify HTTP ${response.status}`, codes);
    return PROVIDER_ERROR;
  } catch (error) {
    logProblem(error instanceof Error ? error.name : "unknown_error");
    return PROVIDER_ERROR;
  }
}
