import { publicApiHeaders } from "@/lib/api/cache-headers";
import {
  isPublicContentUnavailable,
  loadPublicServiceAreas,
} from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";
import { serializePublicServiceArea } from "@/lib/api/public-serializers";

/**
 * Public read-only service areas.
 * Does not imply Mirori operates physical offices at these locations.
 */
export async function GET() {
  if (isPublicContentUnavailable()) {
    return jsonError(
      503,
      "content_unavailable",
      "Published content is temporarily unavailable.",
    );
  }

  try {
    const locations = await loadPublicServiceAreas();
    return jsonOk(
      {
        items: locations.map(serializePublicServiceArea),
        count: locations.length,
        note: "Service coverage areas — not physical office locations unless stated on the page.",
      },
      { headers: publicApiHeaders() },
    );
  } catch {
    return jsonError(502, "content_fetch_failed", "Unable to load service areas.");
  }
}
