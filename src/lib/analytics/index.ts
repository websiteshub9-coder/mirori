/**
 * GA4 configuration. The Measurement ID is a public identifier, not a secret.
 */

const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/i;

/** The configured ID, or undefined when it is missing or is not a GA4 ID. */
export function getGaMeasurementId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && MEASUREMENT_ID.test(id) ? id.toUpperCase() : undefined;
}

/**
 * Server only. The ID to load on this deployment, or null. Local development, Vercel preview
 * deployments and the client preview (MIRORI_PREVIEW_MODE) stay out of the client's reports
 * unless MIRORI_ANALYTICS_IN_PREVIEW=true.
 */
export function resolveGaMeasurementId(env: NodeJS.ProcessEnv = process.env): string | null {
  const id = getGaMeasurementId();
  if (!id) return null;
  if (env.MIRORI_ANALYTICS_IN_PREVIEW === "true") return id;
  const isLiveSite =
    env.NODE_ENV === "production" &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === "production") &&
    env.MIRORI_PREVIEW_MODE !== "true";
  return isLiveSite ? id : null;
}

export function isAnalyticsEnabled(): boolean {
  return Boolean(resolveGaMeasurementId());
}
