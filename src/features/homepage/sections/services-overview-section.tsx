import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { ServicesMarquee } from "@/features/homepage/components/services-marquee";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import {
  getServicePanelDescription,
  getServicePanelTitle,
} from "@/lib/content/service-panel";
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

export function ServicesOverviewSectionView({ section, services }: Props) {
  if (services.length === 0) return null;

  const panels = services.slice(0, 4);
  const ctaLabel = section.cta?.label?.trim() || "Explore";

  return (
    <>
      <section aria-label={section.heading?.trim() || "Mirori services"} className="bg-white">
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
                {service.heroMedia ? (
                  <CmsImage
                    media={service.heroMedia}
                    fill
                    priority={index < 2}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="absolute inset-0 z-0 h-full w-full"
                    imageClassName="object-cover object-center transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="absolute inset-0 z-0 bg-navy-800" />
                )}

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
                  <h2 className="font-serif text-[1.75rem] leading-[1.1] font-medium text-white drop-shadow-[0_1px_8px_rgba(10,26,51,0.35)] sm:text-[1.9rem] lg:text-[2.05rem]">
                    {title}
                  </h2>
                  {description ? (
                    <p className="max-w-[16rem] font-sans text-sm leading-relaxed text-white/95">
                      {description}
                    </p>
                  ) : null}
                  <span className="mt-0.5 inline-flex w-fit items-center gap-2 rounded-full border border-white/80 px-3.5 py-1.5 font-sans text-[0.7rem] font-semibold tracking-[0.14em] text-white uppercase transition group-hover:translate-x-1 group-hover:bg-white/15 motion-reduce:group-hover:translate-x-0">
                    {ctaLabel.includes("→") ? ctaLabel : `${ctaLabel} →`}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Visual bridge between service panels and brand introduction */}
      <ServicesMarquee services={services} eyebrow="OUR SERVICES" />
    </>
  );
}
