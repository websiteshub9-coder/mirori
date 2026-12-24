import type { NextRequest } from "next/server";

import { booleanFilter, publicList, slugFilter } from "@/lib/api/public-v1";
import { publicFaqs } from "@/lib/api/public-v1-content";

type Item = Awaited<ReturnType<typeof publicFaqs>>[number];

export function GET(request: NextRequest) {
  return publicList(request, {
    load: publicFaqs,
    filters: {
      category: slugFilter<Item>((item) => item.category),
      featured: booleanFilter<Item>((item) => item.featured),
    },
  });
}
