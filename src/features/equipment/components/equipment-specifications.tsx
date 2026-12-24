import type { SpecificationItemContent } from "@/types/content";

type Props = {
  items: SpecificationItemContent[];
};

export function EquipmentSpecifications({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-[1.25rem] border border-subtle-border bg-soft-white p-6">
      <h2 className="font-heading text-xl text-navy-text">Specifications</h2>
      <dl className="mt-4 divide-y divide-subtle-border/80">
        {items.map((item, index) => (
          <div key={`${item.label}-${index}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
            <dt className="font-sans text-xs font-semibold tracking-[0.12em] text-secondary-text uppercase">
              {item.label}
            </dt>
            <dd className="font-sans text-sm text-navy-text">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
