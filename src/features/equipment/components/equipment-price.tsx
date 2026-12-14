import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

import { equipmentPriceDisplay } from "@/features/equipment/lib/catalogue-filters";

type Props = {
  item: Pick<EquipmentCardContent, "pricing" | "unit">;
  className?: string;
};

export function EquipmentPrice({ item, className }: Props) {
  const label = equipmentPriceDisplay(item);
  if (!label) return null;

  const isPoa = Boolean(item.pricing?.priceOnRequest) || /on request/i.test(label);

  return (
    <p
      className={cn(
        "text-sm font-medium",
        isPoa ? "text-navy-700" : "text-gold-600",
        className,
      )}
    >
      {label}
    </p>
  );
}
