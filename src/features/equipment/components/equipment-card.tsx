import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentPrice } from "@/features/equipment/components/equipment-price";
import { comparableFixedPrice, equipmentPriceDisplay } from "@/features/equipment/lib/catalogue-filters";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { enquiryHrefForEquipment } from "@/features/equipment/lib/enquiry";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent } from "@/types/content";

type Props = {
  item: EquipmentCardContent;
  className?: string;
  showEnquiry?: boolean;
  sizes?: string;
  /** `catalogue` is the editorial card used on /equipment/ and detail pages. */
  variant?: "default" | "catalogue";
};

const CATALOGUE_CARD_SIZES =
  "(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) calc(50vw - 2.5rem), (max-width: 1440px) 30vw, 420px";

/**
 * Shared equipment card — enquiry-led catalogue entry, not an ecommerce product tile.
 */
export function EquipmentCard({
  item,
  className,
  showEnquiry = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  variant = "default",
}: Props) {
  if (variant === "catalogue") {
    return <CatalogueEquipmentCard item={item} className={className} />;
  }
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
          aria-label={`${item.mainImage ? "" : "Image coming soon. "}View details for ${item.title}`}
          className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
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
              <div className="flex h-full items-center justify-center px-4 text-center text-sm text-white/75">
                Image coming soon
              </div>
            )}
          </div>
        </Link>
        {item.featured ? (
          <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-navy-900/85 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.14em] text-turquoise uppercase ring-1 ring-turquoise/40">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {category ? (
          <p className="text-[0.65rem] font-semibold tracking-[0.16em] text-neon uppercase">
            {category}
          </p>
        ) : null}
        <h3 className="mt-2 font-heading text-xl text-navy-900">
          <Link
            href={href}
            className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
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
            className="text-sm font-medium text-navy-900 underline-offset-4 hover:text-neon hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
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

const cardLink =
  "relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-sm font-sans text-sm font-semibold tracking-wide transition-colors duration-[var(--motion-fast)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

/** Image-first card: the title link covers the card; “View details” and “Enquire” sit above it. */
function CatalogueEquipmentCard({ item, className }: { item: EquipmentCardContent; className?: string }) {
  const href = equipmentPathFromSlug(item.slug);
  const description = item.shortDescription?.trim() || item.summary?.trim() || "";
  const category = equipmentCategoryLabel(item);
  const price = equipmentPriceDisplay(item) ?? "Price on request";
  const isPoa = !comparableFixedPrice(item);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border/80",
        "transition-[transform,box-shadow] duration-[var(--motion-normal)] ease-[var(--motion-ease)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] focus-within:shadow-[var(--shadow-lift)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-pale-blue">
        {item.mainImage ? (
          <CmsImage
            media={item.mainImage}
            fill
            sizes={CATALOGUE_CARD_SIZES}
            className="h-full w-full"
            imageClassName="transition-transform duration-[var(--motion-slow)] ease-[var(--motion-ease)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            imageStyle={{ objectPosition: hotspotObjectPosition(item.mainImage) }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-pale-blue via-soft-white to-turquoise/15 text-secondary-text">
            <svg viewBox="0 0 24 24" aria-hidden className="h-8 w-8 text-neon/70" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
              <path d="M12 3.5l8 4v9l-8 4-8-4v-9z" />
              <path d="M4 7.5l8 4 8-4M12 11.5v9" />
            </svg>
            <span className="font-sans text-xs font-semibold tracking-[0.14em] uppercase">Image coming soon</span>
          </div>
        )}
        {item.featured ? (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-sans text-[0.65rem] font-semibold tracking-[0.16em] text-navy-text uppercase shadow-[var(--shadow-soft)] backdrop-blur-sm">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cta-gradient" />
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {category ? (
          <p className="font-sans text-[0.68rem] font-semibold tracking-[0.18em] text-neon uppercase">{category}</p>
        ) : null}
        <h3 className={cn("font-heading text-[1.45rem] leading-snug font-medium text-navy-text", category && "mt-2")}>
          <Link
            href={href}
            className="rounded-sm transition-colors duration-[var(--motion-fast)] after:absolute after:inset-0 after:content-[''] hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            {item.title}
          </Link>
        </h3>
        {description ? (
          <p className="mt-2.5 line-clamp-3 font-sans text-sm leading-relaxed text-secondary-text">{description}</p>
        ) : null}

        <div className="mt-auto pt-5">
          <p
            className={cn(
              "font-sans text-sm font-semibold",
              isPoa ? "text-secondary-text" : "text-navy-text",
            )}
          >
            {price}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-subtle-border pt-2">
            <Link
              href={href}
              aria-label={`View details for ${item.title}`}
              className={cn(cardLink, "text-neon hover:text-navy-text")}
            >
              View details
              <span aria-hidden className="transition-transform duration-[var(--motion-fast)] group-hover:translate-x-0.5">
                →
              </span>
            </Link>
            <Link
              href={enquiryHrefForEquipment(item.slug)}
              aria-label={`Enquire about ${item.title}`}
              className={cn(cardLink, "text-secondary-text hover:text-neon")}
            >
              Enquire
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
