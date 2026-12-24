import Link from "next/link";

import { EquipmentGrid } from "@/features/equipment/components/equipment-grid";
import { proposedRoutes } from "@/config/routes";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
  currentSlug?: string;
};

export function RelatedEquipment({ items, currentSlug }: Props) {
  const related = items.filter((item) => item.slug !== currentSlug);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-equipment-heading" className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-xl">
            <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
              You may also like
              <span aria-hidden className="h-px w-12 bg-cta-gradient" />
            </p>
            <h2
              id="related-equipment-heading"
              className="mt-3 font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl"
            >
              Related equipment
            </h2>
            <p className="mt-3 font-sans text-base leading-relaxed text-secondary-text">
              Other catalogue items that may suit a similar brief. Enquire with Mirori to confirm suitability.
            </p>
          </div>
          <Link
            href={proposedRoutes.equipment}
            className="inline-flex min-h-11 items-center border-b-2 border-turquoise/60 font-sans text-sm font-semibold text-navy-text transition-colors hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
          >
            View full catalogue
          </Link>
        </div>
        <div className="mt-10">
          <EquipmentGrid items={related} variant="catalogue" />
        </div>
      </div>
    </section>
  );
}
