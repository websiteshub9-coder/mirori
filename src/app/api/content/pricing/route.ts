import { publicApiHeaders } from "@/lib/api/cache-headers";
import {
  isPublicContentUnavailable,
  loadPublicEquipment,
  loadPublicServices,
} from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";
import {
  serializePublicEquipment,
  serializePublicService,
} from "@/lib/api/public-serializers";

/**
 * Public pricing snapshot from CMS-managed service and equipment pricing only.
 * Missing prices are never coerced to zero — enquiry / POA is represented explicitly.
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
    const [services, equipment] = await Promise.all([
      loadPublicServices(),
      loadPublicEquipment(),
    ]);

    return jsonOk(
      {
        services: services.map((service) => {
          const serialized = serializePublicService(service);
          return {
            id: serialized.id,
            title: serialized.title,
            slug: serialized.slug,
            path: serialized.path,
            pricing: serialized.pricing,
          };
        }),
        equipment: equipment.map((item) => {
          const serialized = serializePublicEquipment(item);
          return {
            id: serialized.id,
            title: serialized.title,
            slug: serialized.slug,
            path: serialized.path,
            pricing: serialized.pricing,
          };
        }),
      },
      { headers: publicApiHeaders() },
    );
  } catch {
    return jsonError(502, "content_fetch_failed", "Unable to load pricing.");
  }
}
