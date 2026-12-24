import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { CmsImage } from "@/components/media/cms-image";
import { resolveRelatedExperiences } from "@/features/services/lib/experience-page";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import {
  getServicePanelDescription,
  getServicePanelImage,
  getServicePanelTitle,
  hotspotObjectPosition,
} from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ExperienceRelated({ service }: Props) {
  const related = resolveRelatedExperiences(service);
  if (related.items.length === 0) return null;

  const count = related.items.length;

  return (
    <section aria-labelledby="experience-related-heading" className="bg-soft-white pb-16 sm:pb-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2
          id="experience-related-heading"
          className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl"
        >
          {related.heading}
        </h2>
        <ul
          className={cn(
            "mt-8 grid gap-5 sm:mt-10",
            count === 1 ? "max-w-md" : count === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3",
          )}
        >
          {related.items.map((item, index) => {
            const media = getServicePanelImage(item);
            const title = getServicePanelTitle(item);
            const description = getServicePanelDescription(item);
            return (
              <Reveal key={item._id} as="li" delayMs={index * 80}>
                <Link
                  href={servicePathFromSlug(item.slug)}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-navy-900 shadow-[var(--shadow-soft)] ring-1 ring-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
                >
                  {media ? (
                    <CmsImage
                      media={media}
                      fill
                      sizes={
                        count >= 3
                          ? "(max-width: 639px) calc(100vw - 3rem), (max-width: 1440px) 31vw, 410px"
                          : "(max-width: 639px) calc(100vw - 3rem), (max-width: 1440px) 47vw, 620px"
                      }
                      className="absolute inset-0 h-full w-full"
                      imageClassName="transition duration-500 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      imageStyle={{ objectPosition: hotspotObjectPosition(media) }}
                    />
                  ) : null}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/25 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col p-4 text-white lg:p-6">
                    <span className="font-heading text-xl leading-tight font-medium lg:text-2xl">{title}</span>
                    {description ? (
                      <span
                        className={cn(
                          "mt-1.5 font-sans text-sm leading-relaxed text-white/80",
                          count === 3 && "sm:max-lg:hidden",
                        )}
                      >
                        {description}
                      </span>
                    ) : null}
                    <span
                      aria-hidden
                      className="mt-3 inline-flex items-center gap-1.5 font-sans text-xs font-semibold tracking-[0.18em] text-turquoise uppercase"
                    >
                      Explore
                      <span className="transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
