import { Reveal } from "@/components/motion/reveal";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
  className?: string;
  showEnquiry?: boolean;
  emptyMessage?: string;
  variant?: "default" | "catalogue";
  /** Shown as a “Show all equipment” button in the empty state. */
  onReset?: () => void;
};

export function EquipmentGrid({
  items,
  className,
  showEnquiry = false,
  emptyMessage = "No equipment items to display.",
  variant = "default",
  onReset,
}: Props) {
  if (items.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-[1.25rem] border border-dashed border-subtle-border bg-white/70 px-6 py-14 text-center"
      >
        <span
          aria-hidden
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-pale-blue text-neon"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
        </span>
        <p className="mt-4 max-w-md font-sans text-base leading-relaxed text-secondary-text">{emptyMessage}</p>
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="mt-5 inline-flex min-h-11 items-center rounded-full border border-subtle-border bg-white px-5 font-sans text-sm font-semibold text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            Show all equipment
          </button>
        ) : null}
      </div>
    );
  }

  if (variant === "catalogue") {
    return (
      <ul className={cn("mirori-results-fade grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6", className)}>
        {items.map((item, index) => (
          <Reveal key={item._id} as="li" delayMs={(index % 3) * 70} className="h-full">
            <EquipmentCard item={item} variant="catalogue" />
          </Reveal>
        ))}
      </ul>
    );
  }

  return (
    <ul
      className={cn(
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item._id} className="h-full">
          <EquipmentCard item={item} showEnquiry={showEnquiry} />
        </li>
      ))}
    </ul>
  );
}
