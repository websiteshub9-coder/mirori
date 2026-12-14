import { publicApiHeaders } from "@/lib/api/cache-headers";
import {
  isPublicContentUnavailable,
  loadPublicEquipment,
} from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";
import { serializePublicEquipment } from "@/lib/api/public-serializers";

/** Public read-only equipment catalogue — informational, not ecommerce. */
export async function GET() {
  if (isPublicContentUnavailable()) {
    return jsonError(
      503,
      "content_unavailable",
      "Published content is temporarily unavailable.",
    );
  }

  try {
    const items = await loadPublicEquipment();
    return jsonOk(
      {
        items: items.map(serializePublicEquipment),
        count: items.length,
      },
      { headers: publicApiHeaders() },
    );
  } catch {
    return jsonError(502, "content_fetch_failed", "Unable to load equipment.");
  }
}
