import { publicApiHeaders } from "@/lib/api/cache-headers";
import {
  isPublicContentUnavailable,
  loadPublicFaqs,
} from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";
import { serializePublicFaq } from "@/lib/api/public-serializers";

/** Public read-only FAQs — published questions only. */
export async function GET() {
  if (isPublicContentUnavailable()) {
    return jsonError(
      503,
      "content_unavailable",
      "Published content is temporarily unavailable.",
    );
  }

  try {
    const faqs = await loadPublicFaqs();
    return jsonOk(
      {
        items: faqs.map(serializePublicFaq),
        count: faqs.length,
      },
      { headers: publicApiHeaders() },
    );
  } catch {
    return jsonError(502, "content_fetch_failed", "Unable to load FAQs.");
  }
}
