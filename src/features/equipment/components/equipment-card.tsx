import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentPrice } from "@/features/equipment/components/equipment-price";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { enquiryHrefForEquipment } from "@/features/equipment/lib/enquiry";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  item: EquipmentCardContent;
  className?: string;
  showEnquiry?: boolean;
  sizes?: string;
};

/**
 * Shared equipment card — enquiry-led catalogue entry, not an ecommerce product tile.
 */
export function EquipmentCard({
  item,
  className,
  showEnquiry = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
}: Props) {
  const href = equipmentPathFromSlug(item.slug);
  const description = item.shortDescription || item.summary || "";
  const category = equipmentCategoryLabel(item);
  const enquiryLabel = item.enquiryCtaLabel?.trim() || "Enquire about this item";

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[1rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5",
        className,
      )}
    >
      <div className="relative">
        <Link
          href={href}
          aria-label={`View details for ${item.title}`}
          className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
        >
          <div className="relative aspect-[4/3] bg-navy-800">
            {item.mainImage ? (
              <CmsImage
                media={item.mainImage}
                fill
                className="h-full w-full transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                sizes={sizes}
              />
            ) : (
              <div className="flex h-full items-center justify-center px-4 text-center text-sm text-ivory-200">
                Image coming soon
              </div>
            )}
          </div>
        </Link>
        {item.featured ? (
          <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-navy-900/85 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.14em] text-gold-400 uppercase ring-1 ring-gold-400/40">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {category ? (
          <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-gold-600 uppercase">
            {category}
          </p>
        ) : null}
        <h3 className="mt-2 font-serif text-xl text-navy-900">
          <Link
            href={href}
            className="hover:text-gold-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          >
            {item.title}
          </Link>
        </h3>
        {description ? (
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p>
        ) : (
          <div className="flex-1" />
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <EquipmentPrice item={item} />
          <Link
            href={href}
            className="text-sm font-medium text-navy-900 underline-offset-4 hover:text-gold-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          >
            View details
          </Link>
        </div>
        {showEnquiry ? (
          <div className="mt-4">
            <ButtonLink
              cta={{
                label: enquiryLabel,
                href: enquiryHrefForEquipment(item.slug),
                style: "secondary",
              }}
              tone="onLight"
              className="w-full"
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
