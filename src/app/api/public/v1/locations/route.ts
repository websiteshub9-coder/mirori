import type { NextRequest } from "next/server";

import { publicList } from "@/lib/api/public-v1";
import { publicLocations } from "@/lib/api/public-v1-content";

export function GET(request: NextRequest) {
  return publicList(request, {
    load: publicLocations,
    extra: { note: "Areas Mirori covers. They are not offices." },
  });
}
