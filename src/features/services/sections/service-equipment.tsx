import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { proposedRoutes } from "@/config/routes";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
};

export function ServiceEquipment({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="bg-pale-blue py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-3xl text-navy-900 sm:text-4xl">
              Featured equipment
            </h2>
            <p className="mt-3 max-w-xl text-muted">
              Catalogue items managed in Sanity. Prices appear only when approved. Enquire to discuss sourcing — this is not an online store.
            </p>
          </div>
          <ButtonLink
            cta={{ label: "Browse Equipment", href: proposedRoutes.equipment, style: "text" }}
            tone="onLight"
          />
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item._id} className="h-full">
              <EquipmentCard item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
