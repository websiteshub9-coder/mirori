import { CmsImage } from "@/components/media/cms-image";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import type { HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
};

export function CtaBannerSectionView({ section }: Props) {
  const cta =
    section.cta ??
    ({
      label: "Get a Quote",
      href: proposedRoutes.contact,
      style: "primary" as const,
    });

  return (
    <section className="relative overflow-hidden border-y border-subtle-border bg-pale-blue text-navy-text">
      {section.media ? (
        <div className="absolute inset-y-0 right-0 hidden w-[46%] opacity-35 lg:block">
          <CmsImage
            media={section.media}
            fill
            className="h-full w-full"
            sizes="40vw"
            imageClassName="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-pale-blue" />
        </div>
      ) : null}
      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 py-14 sm:py-16 lg:px-10 lg:py-20">
        <Reveal className="max-w-2xl">
          {section.heading ? (
            <h2 className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl lg:text-5xl">
              {section.heading}
            </h2>
          ) : null}
          {section.supportingText || section.description ? (
            <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {section.supportingText || section.description}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink cta={cta} tone="onLight" />
            <ButtonLink
              cta={{
                label: "Contact Mirori",
                href: proposedRoutes.contact,
                style: "secondary",
              }}
              tone="onLight"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
