import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import type { EquipmentCardContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: EquipmentCardContent[];
};

export function FeaturedEquipmentSectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading heading={section.heading} description={section.description} />
          {section.cta ? <ButtonLink cta={section.cta} tone="onLight" /> : null}
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item._id} className="h-full">
              <EquipmentCard
                item={item}
                sizes="(max-width: 768px) 100vw, 25vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
