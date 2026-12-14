import { PolaroidFrame } from "@/components/cards/polaroid-frame";
import { CmsImage } from "@/components/media/cms-image";
import type { PolaroidFrameContent, PolaroidSlot } from "@/types/content";

const SLOT_ORDER: PolaroidSlot[] = ["rightRear", "upperLeft", "lowerLeft", "main"];

type PolaroidCollageProps = {
  frames: PolaroidFrameContent[];
};

export function PolaroidCollage({ frames }: PolaroidCollageProps) {
  const bySlot = new Map(frames.filter((f) => f.media).map((frame) => [frame.slot, frame]));
  if (bySlot.size === 0) return null;

  const ordered = SLOT_ORDER.map((slot) => bySlot.get(slot)).filter(
    (frame): frame is PolaroidFrameContent => Boolean(frame),
  );

  return (
    <>
      {/* Mobile: intentional redesign — overlapping strip, not a shrunk desktop collage */}
      <div className="relative mx-auto flex max-w-md justify-center px-2 md:hidden" aria-label="Mirori event photography collage">
        {ordered.map((frame, index) => (
          <figure
            key={frame._key ?? frame.slot}
            className="w-[42%] shrink-0 rounded-[0.65rem] bg-ivory-100 p-1.5 pb-7 shadow-[0_14px_36px_rgba(11,18,32,0.28)] ring-1 ring-navy-950/5"
            style={{
              transform: `rotate(${index % 2 === 0 ? -4 : 5}deg) translateY(${index === 1 ? 18 : index === 2 ? 8 : 0}px)`,
              zIndex: index === ordered.length - 1 ? 4 : index + 1,
              marginLeft: index === 0 ? 0 : -28,
            }}
          >
            <CmsImage
              media={frame.media}
              fill
              priority={frame.slot === "main"}
              sizes="40vw"
              className="aspect-[3/4] w-full rounded-[0.3rem]"
              imageClassName="rounded-[0.3rem]"
            />
            {frame.caption ? (
              <figcaption className="mt-2 text-center font-script text-base text-navy-800">
                {frame.caption}
              </figcaption>
            ) : (
              <span className="mt-2 block h-4" aria-hidden />
            )}
          </figure>
        ))}
      </div>

      {/* Desktop / tablet collage */}
      <div
        className="relative mx-auto hidden aspect-[5/5.2] w-full max-w-none md:block"
        aria-label="Mirori event photography collage"
      >
        {ordered.map((frame) => (
          <PolaroidFrame
            key={frame._key ?? frame.slot}
            frame={frame}
            priority={frame.slot === "main"}
          />
        ))}
      </div>
    </>
  );
}
