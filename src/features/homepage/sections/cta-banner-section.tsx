import { CmsImage } from "@/components/media/cms-image";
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
    <section className="relative overflow-hidden bg-navy-900 text-ivory-50">
      {section.media ? (
        <div className="absolute inset-y-0 right-0 hidden w-[46%] opacity-35 lg:block">
          <CmsImage
            media={section.media}
            fill
            className="h-full w-full"
            sizes="40vw"
            imageClassName="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-navy-900" />
        </div>
      ) : null}
      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          {section.heading ? (
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {section.heading}
            </h2>
          ) : null}
          {section.supportingText || section.description ? (
            <p className="mt-4 text-base leading-relaxed text-ivory-200 sm:text-lg">
              {section.supportingText || section.description}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink cta={cta} />
            <ButtonLink
              cta={{
                label: "Contact Mirori",
                href: proposedRoutes.contact,
                style: "secondary",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
