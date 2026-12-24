"use client";

import { cn } from "@/lib/utils/cn";

export type FilterChipOption = {
  /** `null` is the “show everything” option. */
  value: string | null;
  label: string;
  count?: number;
};

type Props = {
  /** Accessible name for the group, e.g. “Filter photos by category”. */
  label: string;
  options: FilterChipOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  /** Read after counts by screen readers, e.g. “photos” gives “(4 photos)”. */
  countNoun?: string;
};

/**
 * Pill toggle buttons (`aria-pressed`, reachable with Tab). Scrolls sideways on phones and
 * wraps from the `sm` breakpoint.
 */
export function FilterChips({ label, options, selected, onSelect, countNoun = "items" }: Props) {
  if (options.length === 0) return null;

  return (
    <div
      role="group"
      aria-label={label}
      className="relative -mx-6 flex gap-2 overflow-x-auto px-6 py-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <button
            key={option.value ?? "__all__"}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(option.value)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 font-sans text-sm font-semibold tracking-wide",
              "transition-[background-color,color,box-shadow,border-color] duration-[var(--motion-fast)] ease-[var(--motion-ease)] motion-reduce:transition-none",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
              isSelected
                ? "bg-cta-gradient text-navy-950 shadow-[0_10px_24px_rgba(70,101,240,0.24)]"
                : "border border-subtle-border bg-white text-navy-text hover:border-turquoise/70 hover:text-neon",
            )}
          >
            {option.label}
            {typeof option.count === "number" ? (
              <span
                className={cn(
                  "inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[0.7rem] leading-none tabular-nums",
                  isSelected ? "bg-white/25 text-white" : "bg-pale-blue text-secondary-text",
                )}
              >
                <span className="sr-only">(</span>
                {option.count}
                <span className="sr-only">{` ${countNoun})`}</span>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
