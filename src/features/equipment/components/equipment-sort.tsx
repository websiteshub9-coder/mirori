"use client";

import type { EquipmentSortOption } from "@/features/equipment/lib/catalogue-filters";

type Props = {
  value: EquipmentSortOption;
  onChange: (value: EquipmentSortOption) => void;
  priceSortAvailable: boolean;
};

const OPTIONS: Array<{ value: EquipmentSortOption; label: string }> = [
  { value: "featured", label: "Featured first" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "price-asc", label: "Price (low to high)" },
];

/** Native select (keyboard and screen-reader friendly); price sort only appears when fixed prices exist. */
export function EquipmentSort({ value, onChange, priceSortAvailable }: Props) {
  return (
    <div className="flex w-full items-center gap-3 sm:w-auto">
      <label
        htmlFor="equipment-sort"
        className="shrink-0 font-sans text-xs font-semibold tracking-[0.14em] text-secondary-text uppercase"
      >
        Sort
      </label>
      <div className="relative w-full sm:w-56 xl:w-48 2xl:w-56">
        <select
          id="equipment-sort"
          value={value}
          onChange={(event) => onChange(event.target.value as EquipmentSortOption)}
          className="min-h-12 w-full cursor-pointer appearance-none rounded-full border border-subtle-border bg-white py-3 pr-11 pl-5 font-sans text-[0.95rem] text-navy-text shadow-[var(--shadow-soft)] transition-[border-color] duration-[var(--motion-fast)] hover:border-turquoise/60 focus-visible:border-neon/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
        >
          {OPTIONS.filter((option) => option.value !== "price-asc" || priceSortAvailable).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-secondary-text"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}
