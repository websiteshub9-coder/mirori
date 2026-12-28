import Link from "next/link";

import { getServicePanelTitle } from "@/lib/content/service-panel";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { cn } from "@/lib/utils/cn";
import type { ServiceCardContent } from "@/types/content";

type Props = {
  services: ServiceCardContent[];
  eyebrow?: string | null;
};

const ICON_TONES = [
  "text-turquoise bg-turquoise/12 ring-turquoise/25",
  "text-aqua bg-aqua/12 ring-aqua/25",
  "text-sky bg-sky/15 ring-sky/30",
  "text-neon bg-neon/10 ring-neon/25",
] as const;

/**
 * Compact glassmorphism services marquee for the first viewport.
 * CMS-driven from published Sanity services; track duplicated for CSS loop only.
 */
export function ServicesMarquee({ services, eyebrow }: Props) {
  const items = services
    .filter((service) => service.title?.trim() && service.slug?.trim())
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  if (items.length === 0) return null;

  const label = eyebrow?.trim() || "OUR SERVICES";
  // Short catalogues: repeat once inside each track half so the strip stays full.
  // The clone half still provides the seamless -50% CSS loop.
  const densified = items.length > 0 && items.length < 5;
  const trackItems = densified ? [...items, ...items] : items;

  return (
    <section
      aria-label="Mirori services"
      className="relative z-[5] px-3 pb-2.5 pt-1.5 sm:px-5 sm:pb-3 sm:pt-2 lg:px-8"
    >
      <div
        className={cn(
          "mirori-glass-marquee relative mx-auto flex w-full max-w-[var(--width-wide)] items-center gap-3 overflow-hidden rounded-[1.35rem] sm:gap-4 sm:rounded-[1.5rem]",
          "border border-white/70 bg-gradient-to-r from-white/70 via-pale-blue/55 to-white/60",
          "shadow-[0_10px_32px_rgba(16,38,75,0.08),inset_0_1px_0_rgba(255,255,255,0.85)]",
          "backdrop-blur-xl supports-[backdrop-filter]:bg-white/40",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_120%_at_0%_50%,rgba(64,224,208,0.14),transparent_55%),radial-gradient(70%_120%_at_100%_50%,rgba(70,101,240,0.1),transparent_55%)]"
        />

        <p className="relative z-[1] shrink-0 py-4 pl-4 font-sans text-[0.65rem] font-semibold tracking-[0.2em] text-turquoise-deep uppercase sm:pl-5 sm:text-[0.7rem]">
          {label}
        </p>

        <div
          aria-hidden
          className="relative z-[1] hidden h-9 w-px shrink-0 bg-gradient-to-b from-transparent via-turquoise/40 to-transparent sm:block"
        />

        <div className="mirori-marquee relative z-[1] min-w-0 flex-1 py-3 pr-2 sm:py-3.5 sm:pr-3">
          <ul className="sr-only">
            {items.map((service) => (
              <li key={`sr-${service._id}`}>
                <Link href={servicePathFromSlug(service.slug)}>
                  {marqueeLabel(service)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mirori-marquee-track" aria-hidden>
            <MarqueeGroup items={trackItems} densify={densified} />
            <MarqueeGroup items={trackItems} densify={densified} clone />
          </div>
        </div>
      </div>
    </section>
  );
}

function MarqueeGroup({
  items,
  clone = false,
  densify = false,
}: {
  items: ServiceCardContent[];
  clone?: boolean;
  densify?: boolean;
}) {
  return (
    <div
      className={cn(
        "mirori-marquee-group flex shrink-0 items-center gap-2.5 sm:gap-3",
        clone && "mirori-marquee-clone",
        densify && "mirori-marquee-densify",
      )}
    >
      {items.map((service, index) => {
        const href = servicePathFromSlug(service.slug);
        const title = marqueeLabel(service);
        const tone = ICON_TONES[index % ICON_TONES.length];

        return (
          <Link
            key={`${clone ? "clone" : "main"}-${service._id}-${index}`}
            href={href}
            tabIndex={-1}
            className={cn(
              "group inline-flex items-center gap-2.5 rounded-full whitespace-nowrap",
              "border border-white/80 bg-white/75 px-3 py-2 shadow-[0_4px_14px_rgba(16,38,75,0.06)]",
              "backdrop-blur-md transition-[transform,box-shadow,border-color,background-color] duration-300 ease-[var(--motion-ease)]",
              "hover:-translate-y-0.5 hover:border-turquoise/45 hover:bg-white hover:shadow-[0_10px_24px_rgba(70,101,240,0.14)]",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
              "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              "sm:gap-3 sm:px-3.5 sm:py-2.5",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 transition duration-300 sm:h-8 sm:w-8",
                tone,
                "group-hover:brightness-110",
              )}
            >
              <ServiceIcon slug={service.slug} />
            </span>
            <span className="font-sans text-[0.8rem] font-semibold text-navy-text sm:text-[0.9rem]">
              {title}
            </span>
          </Link>
        );
      })}
      {/* Trailing spacer so loop seam matches inter-item gap */}
      <span aria-hidden className="inline-block w-2.5 shrink-0 sm:w-3" />
    </div>
  );
}

function marqueeLabel(service: ServiceCardContent): string {
  const title = service.title.trim();
  if (service.slug === "360-photo-booth-hire" && /^360\s/i.test(title) && !title.includes("°")) {
    return title.replace(/^360\b/i, "360°");
  }
  // These two use the short homepage name, so one edit in Sanity changes both places.
  if (service.slug === "wedding-event-photography" || service.slug === "event-equipment-supplies") {
    return getServicePanelTitle(service);
  }
  return title;
}

function ServiceIcon({ slug }: { slug: string }) {
  const key = slug.trim().toLowerCase();
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 sm:h-4 sm:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {key.includes("360") || key.includes("spin") ? (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.1 6.1l1.6 1.6M16.3 16.3l1.6 1.6M17.9 6.1l-1.6 1.6M7.7 16.3l-1.6 1.6" />
        </>
      ) : key.includes("ai") ? (
        <path d="M12 3.5l1.4 5.1L18.5 10l-5.1 1.4L12 16.5l-1.4-5.1L5.5 10l5.1-1.4L12 3.5z" />
      ) : key.includes("wedding") || key.includes("photo") ? (
        <>
          <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
          <circle cx="12" cy="13" r="3" />
        </>
      ) : key.includes("equipment") || key.includes("lighting") ? (
        <>
          <path d="M9 3.5h6v3.2l1.6 2.4v4.4H7.4V9.1L9 6.7z" />
          <path d="M10 13.5v7M14 13.5v7M8.5 20.5h7" />
        </>
      ) : (
        <>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M4 15l4-3 3 2 4-4 5 5" />
        </>
      )}
    </svg>
  );
}
