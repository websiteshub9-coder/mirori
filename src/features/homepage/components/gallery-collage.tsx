import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import { proposedRoutes } from "@/config/routes";
import { cn } from "@/lib/utils/cn";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
};

const SLOTS = [
  {
    // Image B — left, behind centre
    key: "left",
    className:
      "z-[12] w-[42%] sm:w-[38%] lg:w-[36%] top-[14%] left-0 rotate-[-8deg]",
    aspect: "aspect-[3/4]",
    priority: false,
  },
  {
    // Image C — upper right
    key: "top-right",
    className:
      "z-[14] w-[40%] sm:w-[36%] lg:w-[34%] top-0 right-0 rotate-[8deg]",
    aspect: "aspect-[4/3]",
    priority: false,
  },
  {
    // Image D — lower right
    key: "bottom-right",
    className:
      "z-[16] w-[38%] sm:w-[34%] lg:w-[32%] bottom-[2%] right-[2%] sm:right-[4%] rotate-[-6deg]",
    aspect: "aspect-[3/4]",
    priority: false,
  },
  {
    // Image A — central anchor on top
    key: "centre",
    className:
      "z-[20] w-[58%] sm:w-[54%] lg:w-[52%] top-[12%] left-[22%] sm:left-[24%] lg:left-[26%] rotate-[6deg]",
    aspect: "aspect-[5/5.5]",
    priority: true,
    elevated: true,
  },
] as const;

/**
 * Four-photo editorial collage — individual frames, tilts and overlaps.
 * Uses published Sanity gallery items only.
 */
export function GalleryCollage({ items }: Props) {
  const photos = items.slice(0, 4);
  if (photos.length === 0) return null;

  // Map available photos into collage slots (centre last for stacking intent)
  const assignment = [
    photos[1] ?? photos[0]!, // left
    photos[2] ?? photos[0]!, // top-right
    photos[3] ?? photos[1] ?? photos[0]!, // bottom-right
    photos[0]!, // centre
  ];

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      {/* Soft orbital curves */}
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-[-4%] h-[108%] w-[108%] text-cerulean/35"
        viewBox="0 0 640 560"
        fill="none"
      >
        <path
          d="M80 300 C 140 180, 240 120, 340 150 C 460 190, 520 280, 560 360"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          opacity="0.7"
        />
        <path
          d="M60 220 C 160 140, 280 100, 400 140 C 500 175, 560 250, 590 340"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.45"
        />
      </svg>

      <div className="relative mx-auto aspect-[1.05/1] w-full sm:aspect-[1.1/1]">
        {SLOTS.map((slot, index) => {
          const item = assignment[index];
          if (!item) return null;
          return (
            <Reveal
              key={`${slot.key}-${item._id}`}
              delayMs={120 + index * 90}
              className={cn("absolute", slot.className)}
            >
              <PolaroidFrame
                item={item}
                aspect={slot.aspect}
                priority={slot.priority}
                elevated={"elevated" in slot && slot.elevated}
              />
            </Reveal>
          );
        })}

        {/* Decorative camera badge — upper left of collage */}
        <span
          aria-hidden
          className="absolute top-[8%] left-[8%] z-[25] inline-flex h-11 w-11 items-center justify-center rounded-full border border-turquoise/25 bg-white text-turquoise shadow-[0_10px_24px_rgba(16,38,75,0.1)] sm:h-12 sm:w-12"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.55">
            <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
        </span>

        {/* Decorative gallery badge — lower right */}
        <span
          aria-hidden
          className="absolute right-[6%] bottom-[10%] z-[25] inline-flex h-11 w-11 items-center justify-center rounded-full border border-neon/20 bg-white text-neon shadow-[0_10px_24px_rgba(16,38,75,0.1)] sm:h-12 sm:w-12"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.55">
            <rect x="3.5" y="5" width="17" height="14" rx="2" />
            <path d="M3.5 15.5l4.2-3.4 3.1 2.4 4-4.2 5.7 5.2" />
            <circle cx="9" cy="9.5" r="1.4" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function PolaroidFrame({
  item,
  aspect,
  priority,
  elevated,
}: {
  item: GalleryItemContent;
  aspect: string;
  priority?: boolean;
  elevated?: boolean;
}) {
  return (
    <Link
      href={proposedRoutes.gallery}
      aria-label={item.title ? `View gallery — ${item.title}` : "View full gallery"}
      className={cn(
        "group block overflow-hidden rounded-[1.35rem] border-[5px] border-white bg-white",
        "shadow-[0_14px_36px_rgba(16,38,75,0.12),0_2px_8px_rgba(16,38,75,0.06)]",
        "transition-[transform,box-shadow] duration-[var(--motion-normal)] ease-[var(--motion-ease)]",
        "hover:z-30 hover:scale-[1.03] hover:shadow-[0_20px_44px_rgba(16,38,75,0.16)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon",
        "motion-reduce:transition-none motion-reduce:hover:scale-100",
        elevated && "shadow-[0_20px_48px_rgba(16,38,75,0.16),0_4px_12px_rgba(16,38,75,0.08)]",
        aspect,
      )}
    >
      <GalleryMedia
        item={item}
        className="h-full w-full"
        sizes="(max-width: 768px) 55vw, 28vw"
        priority={priority}
        showPlayIndicator={false}
        imageClassName="object-cover transition duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </Link>
  );
}
