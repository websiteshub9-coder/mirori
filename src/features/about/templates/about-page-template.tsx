import Link from "next/link";

import { ServiceCard } from "@/components/cards/service-card";
import { PageHero } from "@/components/content/page-hero";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { CmsImage } from "@/components/media/cms-image";
import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import type { AboutPageContent } from "@/types/content";

type Props = {
  page: AboutPageContent;
  usingFixtures?: boolean;
};

export function AboutPageTemplate({ page, usingFixtures = false }: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "About Mirori";
  const team = page.teamMembers ?? [];
  const values = page.values ?? [];
  const steps = page.approachSteps ?? [];
  const services = page.featuredServices ?? [];
  const gallery = page.featuredGallery ?? [];

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — not production Sanity content
        </div>
      ) : null}

      <PageHero
        eyebrow={page.eyebrow}
        heading={heading}
        introduction={page.intro}
        heroMedia={page.heroMedia}
        primaryCta={page.cta}
        secondaryCta={page.secondaryCta}
        breadcrumbs={[
          { label: "Home", href: proposedRoutes.home },
          { label: heading },
        ]}
      />

      {page.brandStory || page.storyHeading ? (
        <section className="bg-ivory-50 py-16 sm:py-20">
          <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-10">
            <div>
              {page.storyHeading ? (
                <h2 className="font-serif text-3xl text-navy-900 sm:text-4xl">
                  {page.storyHeading}
                </h2>
              ) : null}
              {page.highlightedStatement ? (
                <p className="mt-4 font-serif text-xl leading-relaxed text-gold-700">
                  {page.highlightedStatement}
                </p>
              ) : null}
              <RichTextBlocks value={page.brandStory} className="mt-6" />
            </div>
            {page.storyMedia ? (
              <div className="relative overflow-hidden rounded-[1.25rem] shadow-[var(--shadow-elevated)] ring-1 ring-navy-950/5">
                <CmsImage
                  media={page.storyMedia}
                  fill
                  className="aspect-[4/3] w-full"
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {(page.mission || page.vision) && (
        <section className="bg-navy-900 py-16 text-ivory-50 sm:py-20">
          <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 lg:grid-cols-2 lg:px-10">
            {page.mission ? (
              <div>
                <h2 className="font-serif text-3xl text-gold-400 sm:text-4xl">
                  {page.missionHeading?.trim() || "Mission"}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ivory-200">{page.mission}</p>
              </div>
            ) : null}
            {page.vision ? (
              <div>
                <h2 className="font-serif text-3xl text-gold-400 sm:text-4xl">
                  {page.visionHeading?.trim() || "Vision"}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ivory-200">{page.vision}</p>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {values.length > 0 ? (
        <section className="bg-ivory-100 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading heading="Our values" align="center" className="mx-auto" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((value) => (
                <li
                  key={value.title}
                  className="rounded-[1.1rem] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5"
                >
                  <h3 className="font-serif text-2xl text-navy-900">{value.title}</h3>
                  {value.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted">{value.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {steps.length > 0 ? (
        <section className="bg-ivory-50 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading
              heading={page.approachHeading || "Our approach"}
              description={page.approachDescription}
              align="center"
              className="mx-auto"
            />
            <ol className="mt-12 grid gap-8 lg:grid-cols-3">
              {steps.map((step, index) => (
                <li key={`${step.stepNumber ?? index}-${step.title}`} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold-500/40 bg-white font-serif text-2xl text-gold-600">
                    {step.stepNumber ?? index + 1}
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-navy-900">{step.title}</h3>
                  {step.description ? (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {team.length > 0 ? (
        <section className="bg-ivory-100 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading heading={page.teamHeading || "Team"} align="center" className="mx-auto" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member) => (
                <li
                  key={member.name}
                  className="rounded-[1.1rem] bg-white p-6 text-center shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5"
                >
                  {member.photo ? (
                    <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full">
                      <CmsImage media={member.photo} fill sizes="112px" className="h-full w-full" />
                    </div>
                  ) : null}
                  <h3 className="mt-4 font-serif text-xl text-navy-900">{member.name}</h3>
                  {member.role ? (
                    <p className="text-sm text-gold-600">{member.role}</p>
                  ) : null}
                  {member.bio ? (
                    <p className="mt-2 text-sm leading-relaxed text-muted">{member.bio}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
          <SectionHeading
            heading={page.servicesHeading || "Experiences"}
            description={page.servicesDescription}
          />
          {services.length > 0 ? (
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <li key={service._id}>
                  <ServiceCard service={service} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-muted">
              Featured services will appear here once published in Sanity.
            </p>
          )}
        </div>
      </section>

      {gallery.length > 0 ? (
        <section className="bg-ivory-100 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading
              heading={page.galleryHeading || "Gallery"}
              cta={{
                label: "View full gallery",
                href: proposedRoutes.gallery,
                style: "text",
              }}
            />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {gallery.map((item) => (
                <li key={item._id}>
                  <Link
                    href={proposedRoutes.gallery}
                    className="group relative block overflow-hidden rounded-[1rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                  >
                    {item.media ? (
                      <CmsImage
                        media={item.media}
                        fill
                        className="aspect-square w-full"
                        sizes="(max-width: 768px) 50vw, 20vw"
                        imageClassName="transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : null}
                    <span className="sr-only">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {(page.closingHeading || page.closingCta) && (
        <section className="bg-navy-900 text-ivory-50">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10">
            <AboutClosingCta page={page} />
          </div>
        </section>
      )}
    </main>
  );
}

function AboutClosingCta({ page }: { page: AboutPageContent }) {
  return (
    <div className="max-w-2xl">
      {page.closingHeading ? (
        <h2 className="font-serif text-3xl leading-tight sm:text-4xl">{page.closingHeading}</h2>
      ) : null}
      {page.closingDescription ? (
        <p className="mt-4 text-base leading-relaxed text-ivory-200">{page.closingDescription}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap gap-3">
        {page.closingCta ? <ButtonLink cta={page.closingCta} /> : null}
        {page.closingSecondaryCta ? (
          <ButtonLink
            cta={{
              ...page.closingSecondaryCta,
              style: page.closingSecondaryCta.style ?? "secondary",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}