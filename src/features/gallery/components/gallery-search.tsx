"use client";

import { SearchField } from "@/components/ui/search-field";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function GallerySearch({
  value,
  onChange,
  placeholder = "Search by title, caption or category",
}: Props) {
  return (
    <SearchField
      id="gallery-search"
      label="Search the gallery"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="sm:max-w-sm"
    />
  );
}
