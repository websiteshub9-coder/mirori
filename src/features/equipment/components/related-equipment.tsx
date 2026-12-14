import { EquipmentGrid } from "@/features/equipment/components/equipment-grid";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
  currentSlug?: string;
};

export function RelatedEquipment({ items, currentSlug }: Props) {
  const related = items.filter((item) => item.slug !== currentSlug);
  if (related.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="font-serif text-3xl text-navy-900 sm:text-4xl">
          Related equipment
        </h2>
        <p className="mt-3 max-w-xl text-muted">
          Other catalogue items that may suit a similar brief. Enquire with Mirori to confirm suitability.
        </p>
        <div className="mt-10">
          <EquipmentGrid items={related} />
        </div>
      </div>
    </section>
  );
}
