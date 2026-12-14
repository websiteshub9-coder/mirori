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

export function EquipmentSort({ value, onChange, priceSortAvailable }: Props) {
  return (
    <div className="w-full sm:w-auto">
      <label htmlFor="equipment-sort" className="sr-only">
        Sort equipment
      </label>
      <select
        id="equipment-sort"
        value={value}
        onChange={(event) => onChange(event.target.value as EquipmentSortOption)}
        className="w-full rounded-md border border-navy-900/10 bg-white px-4 py-3 text-sm text-navy-900 shadow-[var(--shadow-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:min-w-[14rem]"
      >
        {OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.value === "price-asc" && !priceSortAvailable}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
