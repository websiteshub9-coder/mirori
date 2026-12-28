import Link from "next/link";
import { stegaClean } from "next-sanity";

import { ServicePanelMedia } from "@/features/homepage/components/service-panel-media";
import { ServicesMarquee } from "@/features/homepage/components/services-marquee";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import {
  getServicePanelDescription,
  getServicePanelImage,
  getServicePanelTitle,
} from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { HomepageSectionContent, ServiceCardContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  services: ServiceCardContent[];
};

/** Soft bottom colour washes — photos stay the primary visual. */
const PANEL_ACCENTS = [
  "from-[#40E0D0]/70 via-[#40E0D0]/15 to-transparent",
  "from-[#52DCE0]/70 via-[#52DCE0]/15 to-transparent",
  "from-[#87CEEB]/70 via-[#87CEEB]/15 to-transparent",
  "from-[#4665F0]/70 via-[#4665F0]/15 to-transparent",
] as const;

const LONG_TITLE = 28;

/**
 * Four primary service panels with the services marquee immediately beneath.
 * Matches the live Mirori homepage: panels → marquee → typewriter brand intro.
 */
export function ServicesOverviewSectionView({ section, services }: Props) {
  if (services.length === 0) return null;

  const panels = services.slice(0, 4);
  const ctaLabel = section.cta?.label?.trim() || "Explore";

  return (
    <>
      <section
        id="experiences"
        aria-label={section.heading?.trim() || "Mirori services"}
        className="bg-white"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {panels.map((service, index) => {
            const href = servicePathFromSlug(service.slug);
            const title = getServicePanelTitle(service);
            const description = getServicePanelDescription(service);
            const accent = PANEL_ACCENTS[index % PANEL_ACCENTS.length];

            return (
              <Link
                key={service._id}
                href={href}
                className="group relative block min-h-[20rem] overflow-hidden bg-navy-900 sm:min-h-[22rem] lg:h-[clamp(30rem,56dvh,33.75rem)] lg:min-h-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
              >
                <ServicePanelMedia
                  heroMedia={getServicePanelImage(service)}
                  panelVideo={service.panelVideo}
                  priority={index < 2}
                  // Desktop panels are tall, so `object-cover` scales the 3:4 photo by height:
                  // the rendered image is ≥ 0.75 × panel height (max 540px → 405px) wide.
                  sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, max(25vw, 405px)"
                  imageClassName="transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />

                {/* Readability scrim — restrained so photography remains dominant */}
                <div
                  aria-hidden
                  className="absolute inset-0 z-[1] bg-gradient-to-t from-navy-950/55 via-navy-950/10 to-transparent"
                />
                <div
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 z-[1] h-[38%] bg-gradient-to-t ${accent} transition duration-500 group-hover:opacity-95`}
                />

                <div className="absolute inset-x-0 bottom-0 z-[2] flex flex-col gap-2 p-5 text-white sm:gap-2.5 sm:p-6 lg:p-6">
                  <h2
                    className={cn(
                      "font-heading font-medium text-white drop-shadow-[0_1px_8px_rgba(10,26,51,0.35)]",
                      // Long service names step down a size so they stay at about three lines.
                      stegaClean(title).length > LONG_TITLE
                        ? "text-[1.35rem] leading-[1.2] sm:text-[1.45rem] lg:text-[1.4rem] xl:text-[1.55rem]"
                        : "text-[1.75rem] leading-[1.1] sm:text-[1.9rem] lg:text-[2.05rem]",
                    )}
                  >
                    {title}
                  </h2>
                  {description ? (
                    <p className="max-w-[16rem] font-sans text-sm leading-relaxed text-white/95">
                      {description}
                    </p>
                  ) : null}
                  <span className="mirori-velvet-explore mt-0.5">
                    <span className="mirori-velvet-explore__label">
                      {ctaLabel.includes("→") ? ctaLabel.replace(/\s*→\s*$/, "") : ctaLabel}
                    </span>
                    <span aria-hidden className="mirori-velvet-explore__arrow">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <ServicesMarquee services={services} eyebrow="OUR SERVICES" />
    </>
  );
}
