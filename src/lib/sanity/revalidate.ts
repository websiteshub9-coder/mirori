import { revalidatePath, revalidateTag } from "next/cache";

import type { RevalidationPlan } from "@/lib/sanity/revalidate-map";

/**
 * Expires cached content at once, so the first visitor after a publish sees it.
 * The "max" profile would serve that visitor the old page while refreshing behind it.
 */
export function applyRevalidation(plan: RevalidationPlan): void {
  for (const tag of plan.tags) revalidateTag(tag, { expire: 0 });
  for (const path of plan.paths) revalidatePath(path);
}
