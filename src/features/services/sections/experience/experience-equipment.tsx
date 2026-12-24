import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { CmsImage } from "@/components/media/cms-image";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { resolveEquipmentShowcase } from "@/features/services/lib/experience-page";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

/** Links into the existing enquiry-led catalogue; item data stays on the equipment documents. */
export function ExperienceEquipment({ service }: Props) {
  const showcase = resolveEquipmentShowcase(service);
  if (showcase.items.length === 0) return null;

  const count = showcase.items.length;
  const columns =
    count === 1
      ? "mx-auto max-w-md"
      : count === 2 || count === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";
  const sizes =
    count === 1
      ? "(max-width: 639px) calc(100vw - 3rem), 448px"
      : count === 2 || count === 4
        ? "(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) 47vw, (max-width: 1440px) 23vw, 310px"
        : "(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) 47vw, (max-width: 1440px) 31vw, 410px";

  return (
    <section
      id="equipment"
      aria-labelledby="experience-equipment-heading"
      className="scroll-mt-24 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="experience-equipment-heading"
              className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl"
            >
              {showcase.heading}
            </h2>
            {showcase.description ? (
              <p className="mt-3 font-sans text-base leading-relaxed text-secondary-text">
                {showcase.description}
              </p>
            ) : null}
          </div>
          <Link
            href={showcase.cta.href}
            target={showcase.cta.openInNewTab ? "_blank" : undefined}
            rel={showcase.cta.openInNewTab ? "noopener noreferrer" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-neon/35 bg-white px-5 py-2.5 font-sans text-sm font-semibold tracking-wide text-neon shadow-[0_6px_16px_rgba(70,101,240,0.08)] transition-[border-color,box-shadow,color] duration-[var(--motion-fast)] hover:border-neon hover:shadow-[0_10px_24px_rgba(70,101,240,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:self-auto"
          >
            {showcase.cta.label.replace(/\s*→\s*$/, "")}
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ul className={cn("mt-8 grid gap-5 sm:mt-10", columns)}>
          {showcase.items.map((item, index) => {
            const category = equipmentCategoryLabel(item);
            const description = item.shortDescription?.trim() || item.summary?.trim() || null;
            return (
              <Reveal key={item._id} as="li" delayMs={index * 80} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-soft-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border/80 transition-shadow duration-300 focus-within:shadow-[0_18px_40px_rgba(16,38,75,0.12)] hover:shadow-[0_18px_40px_rgba(16,38,75,0.12)] motion-reduce:transition-none">
                  <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
                    {item.mainImage ? (
                      <CmsImage
                        media={item.mainImage}
                        fill
                        sizes={sizes}
                        className="h-full w-full"
                        imageClassName="transition duration-500 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        imageStyle={{ objectPosition: hotspotObjectPosition(item.mainImage) }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-pale-blue font-sans text-sm text-secondary-text">
                        Image coming soon
                      </div>
                    )}
                    {category ? (
                      <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 font-sans text-[0.65rem] font-semibold tracking-[0.16em] text-neon uppercase shadow-[var(--shadow-soft)] backdrop-blur">
                        {category}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-heading text-xl leading-snug font-medium text-navy-text">
                      <Link
                        href={equipmentPathFromSlug(item.slug)}
                        className="after:absolute after:inset-0 after:rounded-[1.25rem] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-neon"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    {description ? (
                      <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-secondary-text">
                        {description}
                      </p>
                    ) : (
                      <div className="flex-1" />
                    )}
                    <span
                      aria-hidden
                      className="mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-neon"
                    >
                      View details
                      <span className="transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
