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
    <section className="relative overflow-hidden bg-navy-900 text-ivory-50">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,87,0.14),transparent_40%)]" />
      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-ivory-200">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={proposedRoutes.home}
                className="hover:text-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
              >
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-gold-400">Gallery</li>
          </ol>
        </nav>
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14 lg:px-10 lg:py-20">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-400 uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {heading}
          </h1>
          {introduction ? (
            <p className="mt-5 text-base leading-relaxed text-ivory-200 sm:text-lg">
              {introduction}
            </p>
          ) : null}
          {page.cta ? (
            <div className="mt-8">
              <ButtonLink cta={page.cta} />
            </div>
          ) : null}
        </div>

        {page.heroMedia ? (
          <div className="relative overflow-hidden rounded-[1.25rem] bg-navy-800 shadow-[var(--shadow-elevated)] ring-1 ring-white/10">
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
