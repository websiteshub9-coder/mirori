/**
 * Sanity environment helpers.
 * Public: projectId + dataset only.
 * Private tokens must never use NEXT_PUBLIC_.
 */

export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-01-01";

export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || "";

export function isSanityConfigured(): boolean {
  return Boolean(projectId);
}

export function getSanityWriteToken(): string | undefined {
  return process.env.SANITY_API_WRITE_TOKEN?.trim() || undefined;
}

export function getSanityReadToken(): string | undefined {
  return process.env.SANITY_API_READ_TOKEN?.trim() || undefined;
}

export function assertSanityConfigured(): void {
  if (!projectId) {
    throw new Error(
      "Sanity is not configured. Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET. See docs/cms/sanity-architecture.md.",
    );
  }
}
