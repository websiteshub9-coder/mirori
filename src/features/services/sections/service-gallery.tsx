import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import { proposedRoutes } from "@/config/routes";
import type { GalleryItemContent, MediaRefContent, ServiceGalleryEntry } from "@/types/content";

type GalleryEntry = ServiceGalleryEntry | GalleryItemContent | MediaRefContent;

type Props = {
  items: GalleryEntry[];
};

function isGalleryItem(item: GalleryEntry): item is GalleryItemContent {
  return "_id" in item && typeof (item as GalleryItemContent)._id === "string";
}

function resolveMedia(item: GalleryEntry): MediaRefContent | null {
  if (isGalleryItem(item)) return item.media ?? item.posterImage ?? null;
  if ("source" in item) return item as MediaRefContent;
  return null;
}

export function ServiceGallery({ items }: Props) {
  const usable = items.filter((item) => resolveMedia(item));
  if (usable.length === 0) return null;

  return (
    <section className="bg-ivory-50 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl text-navy-900 sm:text-4xl">Related work</h2>
            <p className="mt-3 max-w-xl text-muted">
              A selection of visuals connected to this experience. Browse the full gallery for more.
            </p>
          </div>
          <ButtonLink
            cta={{ label: "View Full Gallery", href: proposedRoutes.gallery, style: "text" }}
            tone="onLight"
          />
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {usable.map((item, index) => {
            const key = isGalleryItem(item)
              ? item._id
              : `${resolveMedia(item)?.r2?.objectKey ?? "media"}-${index}`;
            return (
              <li
                key={key}
                className="overflow-hidden rounded-[1rem] bg-navy-800 shadow-[var(--shadow-soft)]"
              >
                <Link
                  href={proposedRoutes.gallery}
                  className="group relative block aspect-[4/3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                  aria-label={
                    isGalleryItem(item) && item.title
                      ? `View gallery — ${item.title}`
                      : "View full gallery"
                  }
                >
                  {isGalleryItem(item) ? (
                    <GalleryMedia
                      item={item}
                      className="h-full w-full"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      imageClassName="transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <GalleryMedia
                      item={{
                        _id: key,
                        media: resolveMedia(item),
                      }}
                      className="h-full w-full"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      imageClassName="transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      showPlayIndicator={false}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
