"use client";

import { cn } from "@/lib/utils/cn";
import type { GalleryCategorySummary } from "@/types/content";

type Category = GalleryCategorySummary & { count?: number };

type Props = {
  categories: Category[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
  /** Total photos, shown on the “All” filter when counts are enabled. */
  totalCount?: number;
  showCounts?: boolean;
};

/** Toggle-button filters: native buttons with `aria-pressed`, reachable with Tab. */
export function GalleryCategoryNavigation({
  categories,
  selectedSlug,
  onSelect,
  totalCount,
  showCounts = false,
}: Props) {
  if (categories.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Filter photos by category"
      className="relative -mx-6 flex gap-2 overflow-x-auto px-6 py-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <CategoryChip
        label="All"
        count={showCounts ? totalCount : undefined}
        selected={selectedSlug === null}
        onClick={() => onSelect(null)}
      />
      {categories.map((category) => (
        <CategoryChip
          key={category._id}
          label={category.title}
          count={showCounts ? category.count : undefined}
          selected={selectedSlug === category.slug}
          onClick={() => onSelect(category.slug)}
        />
      ))}
    </div>
  );
}

function CategoryChip({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 font-sans text-sm font-semibold tracking-wide",
        "transition-[background-color,color,box-shadow,border-color] duration-[var(--motion-fast)] ease-[var(--motion-ease)] motion-reduce:transition-none",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
        selected
          ? "bg-cta-gradient text-white shadow-[0_10px_24px_rgba(70,101,240,0.24)]"
          : "border border-subtle-border bg-white text-navy-text hover:border-turquoise/70 hover:text-neon",
      )}
    >
      {label}
      {typeof count === "number" ? (
        <span
          className={cn(
            "inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[0.7rem] leading-none tabular-nums",
            selected ? "bg-white/25 text-white" : "bg-pale-blue text-secondary-text",
          )}
        >
          <span className="sr-only">(</span>
          {count}
          <span className="sr-only"> photos)</span>
        </span>
      ) : null}
    </button>
  );
}
