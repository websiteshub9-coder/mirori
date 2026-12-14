import { publicApiHeaders } from "@/lib/api/cache-headers";
import {
  isPublicContentUnavailable,
  loadPublicServices,
} from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";
import { serializePublicService } from "@/lib/api/public-serializers";

/** Public read-only services feed — published Sanity content only. */
export async function GET() {
  if (isPublicContentUnavailable()) {
    return jsonError(
      503,
      "content_unavailable",
      "Published content is temporarily unavailable.",
    );
  }

  try {
    const services = await loadPublicServices();
    return jsonOk(
      {
        items: services.map(serializePublicService),
        count: services.length,
      },
      { headers: publicApiHeaders() },
    );
  } catch {
    return jsonError(502, "content_fetch_failed", "Unable to load services.");
  }
}
