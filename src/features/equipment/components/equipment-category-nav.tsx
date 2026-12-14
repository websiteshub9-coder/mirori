"use client";

import { cn } from "@/lib/utils/cn";
import type { EquipmentCategorySummary } from "@/types/content";

type Props = {
  categories: EquipmentCategorySummary[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
};

export function EquipmentCategoryNavigation({
  categories,
  selectedSlug,
  onSelect,
}: Props) {
  if (categories.length === 0) return null;

  const selected = categories.find((category) => category.slug === selectedSlug);

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Equipment categories"
        className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <CategoryChip
          label="All items"
          selected={selectedSlug === null}
          onClick={() => onSelect(null)}
        />
        {categories.map((category) => (
          <CategoryChip
            key={category._id}
            label={category.title}
            selected={selectedSlug === category.slug}
            onClick={() => onSelect(category.slug)}
          />
        ))}
      </div>
      {selected?.description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-muted">{selected.description}</p>
      ) : null}
    </div>
  );
}

function CategoryChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-md px-4 py-2 text-sm font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
        selected
          ? "bg-navy-900 text-ivory-50 ring-1 ring-navy-900"
          : "bg-white text-navy-900 ring-1 ring-navy-900/10 hover:ring-gold-500/50",
      )}
    >
      {label}
      {selected ? <span className="sr-only"> (selected)</span> : null}
    </button>
  );
}
