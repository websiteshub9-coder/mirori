import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import type { GalleryPageContent } from "@/types/content";

type Props = {
  page: GalleryPageContent;
};

export function GalleryHero({ page }: Props) {
  const heading = page.heading?.trim() || "Gallery";
  const eyebrow = page.eyebrow?.trim() || "Our Work";
  const introduction = page.introduction?.trim() || "";

  return (
    <section className="relative overflow-hidden border-b border-subtle-border bg-pale-blue text-navy-text">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow opacity-80" />
      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={proposedRoutes.home}
                className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              >
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-turquoise">Gallery</li>
          </ol>
        </nav>
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14 lg:px-10 lg:py-16">
        <div className="max-w-xl">
          <p className="font-sans text-xs font-semibold tracking-[0.22em] text-turquoise uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight font-medium text-navy-text sm:text-5xl lg:text-6xl">
            {heading}
          </h1>
          {introduction ? (
            <p className="mt-5 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {introduction}
            </p>
          ) : null}
          {page.cta ? (
            <div className="mt-8">
              <ButtonLink cta={page.cta} tone="onLight" />
            </div>
          ) : null}
        </div>

        {page.heroMedia ? (
          <div className="relative overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border">
            <CmsImage
              media={page.heroMedia}
              fill
              priority
              className="aspect-[4/5] w-full sm:aspect-[4/3]"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
