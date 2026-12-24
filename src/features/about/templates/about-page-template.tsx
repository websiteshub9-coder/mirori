import type { ReactNode } from "react";
import Link from "next/link";

import { ServiceCard } from "@/components/cards/service-card";
import { PortableTextBody } from "@/components/content/portable-text-body";
import { EditorialPageHero } from "@/components/hero/editorial-page-hero";
import { CmsImage } from "@/components/media/cms-image";
import { Reveal } from "@/components/motion/reveal";
import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import {
  buildAboutJsonLd,
  resolveAboutApproach,
  resolveAboutClosing,
  resolveAboutGallery,
  resolveAboutHero,
  resolveAboutServices,
  resolveAboutStory,
  resolveAboutTeam,
  resolveAboutValues,
  resolveMissionVision,
  type AboutGalleryTile,
} from "@/features/about/lib/about-page";
import { ExperienceIcon } from "@/features/services/sections/experience/experience-icon";
import { ExperienceSteps } from "@/features/services/sections/experience/experience-steps";
import { proposedRoutes } from "@/config/routes";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { AboutPageContent, TeamMemberContent } from "@/types/content";

type Props = {
  page: AboutPageContent;
  usingFixtures?: boolean;
};

const CONTAINER = "mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10";
const H2 = "font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl lg:text-[2.75rem]";

function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase",
        className,
      )}
    >
      {children}
      <span aria-hidden className="h-px w-12 bg-cta-gradient" />
    </p>
  );
}

function columnsFor(count: number): string {
  if (count >= 4) return "sm:grid-cols-2 lg:grid-cols-4";
  if (count === 3) return "sm:grid-cols-2 lg:grid-cols-3";
  if (count === 2) return "sm:grid-cols-2";
  return "mx-auto max-w-md";
}

export function AboutPageTemplate({ page }: Props) {
  const hero = resolveAboutHero(page);
  const story = resolveAboutStory(page);
  const missionVision = resolveMissionVision(page);
  const values = resolveAboutValues(page);
  const approach = resolveAboutApproach(page);
  const team = resolveAboutTeam(page);
  const services = resolveAboutServices(page);
  const gallery = resolveAboutGallery(page);
  const closing = resolveAboutClosing(page);
  const jsonLd = buildAboutJsonLd(page);

  return (
    <main className="bg-soft-white">
      {jsonLd.map((entry) => (
        <script
          key={entry["@type"] as string}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }}
        />
      ))}

      <EditorialPageHero
        idPrefix="about"
        breadcrumbs={[{ label: "Home", href: proposedRoutes.home }, { label: "About" }]}
        eyebrow={hero.eyebrow}
        heading={hero.heading}
        headingAccent={hero.headingAccent}
        description={hero.description}
        primaryCta={hero.primaryCta}
        secondaryCta={hero.secondaryCta}
        media={hero.media}
      />

      {story ? (
        <section aria-labelledby="about-story-heading" className="bg-white py-16 sm:py-20 lg:py-28">
          <div
            className={cn(
              CONTAINER,
              story.media
                ? "grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-20"
                : "max-w-3xl",
            )}
          >
            {story.media ? (
              <Reveal className="relative mx-auto w-full max-w-sm sm:max-w-md lg:mx-0 lg:max-w-none">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-4 -left-4 hidden h-full w-full rounded-[1.75rem] border border-turquoise/40 sm:block"
                />
                <div className="relative overflow-hidden rounded-[1.75rem] bg-pale-blue shadow-[var(--shadow-elevated)] ring-1 ring-navy-950/5">
                  <CmsImage
                    media={story.media}
                    fill
                    quality={90}
                    className="aspect-[4/5] w-full"
                    imageStyle={{ objectPosition: hotspotObjectPosition(story.media) }}
                    sizes="(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) 28rem, 40vw"
                  />
                </div>
              </Reveal>
            ) : null}

            <Reveal delayMs={story.media ? 120 : 0}>
              {story.eyebrow ? <Eyebrow>{story.eyebrow}</Eyebrow> : null}
              <h2 id="about-story-heading" className={cn(H2, story.eyebrow && "mt-4")}>
                {story.heading}
              </h2>
              {story.body ? (
                <PortableTextBody value={story.body} className="mt-6 max-w-2xl" />
              ) : null}
              {story.statement ? (
                <figure className="mt-8 border-l-2 border-turquoise pl-6">
                  <blockquote className="font-serif text-xl leading-relaxed text-navy-text italic sm:text-2xl">
                    {story.statement}
                  </blockquote>
                </figure>
              ) : null}
            </Reveal>
          </div>
        </section>
      ) : null}

      {missionVision.length > 0 ? (
        <section aria-label="Mission and vision" className="relative overflow-hidden bg-pale-blue py-16 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-turquoise/12 blur-3xl" />
          <ul className={cn(CONTAINER, "relative grid gap-6", missionVision.length === 2 && "md:grid-cols-2")}>
            {missionVision.map((card, index) => (
              <Reveal key={card.key} as="li" delayMs={index * 110} className="h-full">
                <article className="relative h-full overflow-hidden rounded-[1.5rem] bg-white p-7 shadow-[var(--shadow-soft)] ring-1 ring-subtle-border/70 sm:p-9">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-cta-gradient" />
                  <h2>
                    <span className="font-sans text-xs font-semibold tracking-[0.22em] text-neon uppercase">{card.label}</span>
                  </h2>
                  <p className="mt-4 font-serif text-xl leading-relaxed text-navy-text sm:text-2xl">{card.text}</p>
                </article>
              </Reveal>
            ))}
          </ul>
        </section>
      ) : null}

      {values ? (
        <section aria-labelledby="about-values-heading" className="bg-soft-white py-16 sm:py-20 lg:py-24">
          <div className={CONTAINER}>
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 id="about-values-heading" className={H2}>
                {values.heading}
              </h2>
              {values.description ? (
                <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
                  {values.description}
                </p>
              ) : null}
            </Reveal>
            <ul className={cn("mt-10 grid gap-5 sm:mt-12 lg:gap-6", columnsFor(values.items.length))}>
              {values.items.map((value, index) => (
                <Reveal key={`${value.title}-${index}`} as="li" delayMs={index * 90} className="h-full">
                  <article className="group h-full rounded-[1.25rem] border border-subtle-border bg-white p-6 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-[var(--motion-fast)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] motion-reduce:hover:translate-y-0 sm:p-7">
                    <span
                      aria-hidden
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-pale-blue text-neon ring-1 ring-turquoise/25"
                    >
                      <ExperienceIcon iconKey={value.iconKey ?? "sparkle"} className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-heading text-2xl leading-snug text-navy-text">{value.title}</h3>
                    {value.description ? (
                      <p className="mt-2 font-sans text-sm leading-relaxed text-secondary-text sm:text-[0.95rem]">
                        {value.description}
                      </p>
                    ) : null}
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {approach ? (
        <ExperienceSteps heading={approach.heading} description={approach.description} steps={approach.steps} />
      ) : null}

      {team ? (
        <section aria-labelledby="about-team-heading" className="bg-soft-white py-16 sm:py-20 lg:py-24">
          <div className={CONTAINER}>
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 id="about-team-heading" className={H2}>
                {team.heading}
              </h2>
            </Reveal>
            <ul className={cn("mt-10 grid gap-6 sm:mt-12", columnsFor(Math.min(team.members.length, 3)))}>
              {team.members.map((member, index) => (
                <Reveal key={`${member.name}-${index}`} as="li" delayMs={(index % 3) * 90} className="h-full">
                  <TeamCard member={member} />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {services ? (
        <section aria-labelledby="about-services-heading" className="bg-white py-16 sm:py-20 lg:py-24">
          <div className={CONTAINER}>
            <Reveal className="max-w-2xl">
              <h2 id="about-services-heading" className={H2}>
                {services.heading}
              </h2>
              {services.description ? (
                <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
                  {services.description}
                </p>
              ) : null}
            </Reveal>
            <ul className={cn("mt-10 grid gap-6", columnsFor(services.services.length))}>
              {services.services.map((service, index) => (
                <Reveal key={service._id} as="li" delayMs={(index % 4) * 80} className="h-full">
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {gallery ? (
        <section aria-labelledby="about-gallery-heading" className="bg-soft-white py-16 sm:py-20 lg:py-24">
          <div className={CONTAINER}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <Reveal className="max-w-2xl">
                <h2 id="about-gallery-heading" className={H2}>
                  {gallery.heading}
                </h2>
                {gallery.description ? (
                  <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
                    {gallery.description}
                  </p>
                ) : null}
              </Reveal>
              <Link
                href={proposedRoutes.gallery}
                className="inline-flex min-h-11 items-center border-b-2 border-turquoise/60 font-sans text-sm font-semibold text-navy-text transition-colors hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
              >
                View full gallery
              </Link>
            </div>
            <AboutGalleryMosaic tiles={gallery.tiles} />
          </div>
        </section>
      ) : null}

      {closing ? (
        <div className="pt-16 sm:pt-20">
          <ClosingCtaBanner
            idPrefix="about"
            heading={closing.heading}
            description={closing.description}
            cta={closing.cta}
            secondaryCta={closing.secondaryCta}
          />
        </div>
      ) : null}
    </main>
  );
}

function TeamCard({ member }: { member: TeamMemberContent }) {
  const initials = member.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <article className="h-full overflow-hidden rounded-[1.25rem] border border-subtle-border bg-white shadow-[var(--shadow-soft)]">
      {member.photo ? (
        <CmsImage
          media={member.photo}
          fill
          className="aspect-[4/5] w-full"
          imageStyle={{ objectPosition: hotspotObjectPosition(member.photo) }}
          sizes="(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) 45vw, 30vw"
        />
      ) : (
        <div aria-hidden className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-pale-blue to-white">
          <span className="font-serif text-5xl text-neon/70">{initials}</span>
        </div>
      )}
      <div className="p-6">
        <h3 className="font-heading text-2xl text-navy-text">{member.name}</h3>
        {member.role ? (
          <p className="mt-1 font-sans text-xs font-semibold tracking-[0.16em] text-neon uppercase">{member.role}</p>
        ) : null}
        {member.bio ? (
          <p className="mt-3 font-sans text-sm leading-relaxed text-secondary-text">{member.bio}</p>
        ) : null}
      </div>
    </article>
  );
}

/** Phones: [0 0][1 2][3 3]. Desktop: a large lead tile with the rest beside it, no empty cells. */
function tileLayout(count: number, index: number): string {
  if (count >= 4) {
    if (index === 0) return "col-span-2 lg:row-span-2";
    if (index === 1) return "lg:col-span-2";
    if (index === 3) return "col-span-2 lg:col-span-1";
    return "";
  }
  if (count === 3) return index === 0 ? "col-span-2 lg:row-span-2" : "lg:col-span-2";
  return "";
}

function AboutGalleryMosaic({ tiles }: { tiles: AboutGalleryTile[] }) {
  const shown = tiles.slice(0, 4);
  const count = shown.length;

  return (
    <ul
      className={cn(
        "mt-10 grid gap-3 sm:gap-4",
        count === 1 ? "grid-cols-1" : "grid-cols-2",
        count >= 3 ? "auto-rows-[10rem] sm:auto-rows-[13rem] lg:auto-rows-[15rem] lg:grid-cols-4" : "auto-rows-[12rem] sm:auto-rows-[18rem]",
      )}
    >
      {shown.map(({ item, image }, index) => {
        const label = item.title?.trim() || item.caption?.trim() || null;
        return (
          <Reveal key={item._id} as="li" delayMs={index * 90} className={cn("h-full", tileLayout(count, index))}>
            <Link
              href={proposedRoutes.gallery}
              className="group relative block h-full overflow-hidden rounded-[1.25rem] bg-pale-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
            >
              <CmsImage
                media={image}
                fill
                alt={item.altText?.trim() || undefined}
                className="h-full w-full"
                imageClassName="transition-transform duration-700 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                imageStyle={{ objectPosition: hotspotObjectPosition(image) }}
                sizes={index === 0 && count >= 3 ? "(max-width: 1023px) 100vw, 50vw" : "(max-width: 1023px) 50vw, 25vw"}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/55 via-navy-950/0 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
              />
              {label ? (
                <span className="absolute inset-x-0 bottom-0 p-4 font-sans text-sm font-medium text-white sm:p-5">
                  {label}
                </span>
              ) : (
                <span className="sr-only">Open the gallery</span>
              )}
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
}
