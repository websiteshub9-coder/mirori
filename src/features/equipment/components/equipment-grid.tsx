import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
  className?: string;
  showEnquiry?: boolean;
  emptyMessage?: string;
};

export function EquipmentGrid({
  items,
  className,
  showEnquiry = false,
  emptyMessage = "No equipment items to display.",
}: Props) {
  if (items.length === 0) {
    return (
      <div
        role="status"
        className="rounded-[1rem] border border-dashed border-navy-900/15 bg-soft-white px-6 py-12 text-center text-muted"
      >
        {emptyMessage}
      </div>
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
