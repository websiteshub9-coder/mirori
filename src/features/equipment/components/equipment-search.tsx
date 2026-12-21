"use client";

import { SearchField } from "@/components/ui/search-field";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function EquipmentSearch({
  value,
  onChange,
  placeholder = "Search by name or category",
}: Props) {
  return (
    <SearchField
      id="equipment-search"
      label="Search equipment"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="sm:w-72 xl:w-74"
    />
  );
}
