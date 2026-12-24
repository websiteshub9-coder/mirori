import type { NextRequest } from "next/server";

import { booleanFilter, publicList, slugFilter } from "@/lib/api/public-v1";
import { publicEquipment } from "@/lib/api/public-v1-content";

type Item = Awaited<ReturnType<typeof publicEquipment>>[number];

export function GET(request: NextRequest) {
  return publicList(request, {
    load: publicEquipment,
    filters: {
      category: slugFilter<Item>((item) => item.category?.slug),
      availability: slugFilter<Item>((item) => item.availability),
      featured: booleanFilter<Item>((item) => item.featured),
    },
  });
}
