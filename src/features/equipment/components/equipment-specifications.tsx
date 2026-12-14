import type { SpecificationItemContent } from "@/types/content";

type Props = {
  items: SpecificationItemContent[];
};

export function EquipmentSpecifications({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="py-10">
      <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">Specifications</h2>
      <dl className="mt-6 divide-y divide-navy-900/10 border-y border-navy-900/10">
        {items.map((item) => (
          <div
            key={`${item.label}-${item.value}`}
            className="grid gap-1 py-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="text-sm font-medium tracking-wide text-navy-900 uppercase">
              {item.label}
            </dt>
            <dd className="text-base text-muted">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
