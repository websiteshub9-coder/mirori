import type { NextRequest } from "next/server";

import { booleanFilter, publicList } from "@/lib/api/public-v1";
import { publicServices } from "@/lib/api/public-v1-content";

type Item = Awaited<ReturnType<typeof publicServices>>[number];

export function GET(request: NextRequest) {
  return publicList(request, {
    load: publicServices,
    filters: { featured: booleanFilter<Item>((item) => item.featured) },
  });
}
