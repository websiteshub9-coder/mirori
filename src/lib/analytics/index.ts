/**
 * Analytics boundary (GA4, etc.).
 * Do not load tracking scripts until the client approves measurement IDs.
 */

export function getGaMeasurementId(): string | undefined {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined;
}

export function isAnalyticsEnabled(): boolean {
  return Boolean(getGaMeasurementId());
}
