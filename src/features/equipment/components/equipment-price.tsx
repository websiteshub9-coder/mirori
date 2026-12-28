import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

import { equipmentPriceParts } from "@/features/equipment/lib/catalogue-filters";

type Props = {
  item: Pick<EquipmentCardContent, "pricing" | "unit">;
  /** `card` for catalogue cards, `detail` for the top of an item page. */
  size?: "card" | "detail";
  className?: string;
};

/** Product-style price: a large amount with a small unit, e.g. “£85 per day”. */
export function EquipmentPrice({ item, size = "card", className }: Props) {
  const { amount, unit, onRequest } = equipmentPriceParts(item);
  const detail = size === "detail";

  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 font-sans text-navy-text", className)}>
      <span className="sr-only">Price: </span>
      <span
        className={cn(
          "min-w-0 leading-tight break-words",
          onRequest
            ? cn("font-semibold", detail ? "text-xl sm:text-2xl" : "text-base")
            : cn("font-bold tracking-tight tabular-nums", detail ? "text-3xl sm:text-4xl" : "text-2xl"),
        )}
      >
        {amount}
      </span>
      {unit ? (
        <span className={cn("text-secondary-text", detail ? "text-base sm:text-lg" : "text-sm")}>{unit}</span>
      ) : null}
    </p>
  );
}
