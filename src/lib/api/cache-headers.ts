/** Shared Cache-Control for public read-only JSON APIs. */
export const PUBLIC_API_CACHE_CONTROL =
  "public, s-maxage=300, stale-while-revalidate=86400";

export function publicApiHeaders(): HeadersInit {
  return {
    "Cache-Control": PUBLIC_API_CACHE_CONTROL,
    "Content-Type": "application/json; charset=utf-8",
  };
}
