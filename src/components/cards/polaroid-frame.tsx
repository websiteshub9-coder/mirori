import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { PolaroidFrameContent, PolaroidSlot } from "@/types/content";

const slotClasses: Record<PolaroidSlot, string> = {
  upperLeft:
    "left-[2%] top-[2%] z-[1] w-[42%] -rotate-[9deg] sm:left-[4%] sm:top-[4%] sm:w-[38%]",
  lowerLeft:
    "bottom-[2%] left-[0%] z-[2] w-[44%] rotate-[7deg] sm:bottom-[6%] sm:left-[2%] sm:w-[40%]",
  main: "left-[28%] top-[12%] z-[4] w-[58%] -rotate-[3deg] sm:left-[30%] sm:top-[10%] sm:w-[54%]",
  rightRear:
    "right-[0%] top-[18%] z-[3] w-[42%] rotate-[8deg] sm:right-[2%] sm:top-[16%] sm:w-[40%]",
};

const floatDelay: Record<PolaroidSlot, string> = {
  upperLeft: "animation-delay-0",
  lowerLeft: "[animation-delay:400ms]",
  main: "[animation-delay:200ms]",
  rightRear: "[animation-delay:600ms]",
};

type PolaroidFrameProps = {
  frame: PolaroidFrameContent;
  priority?: boolean;
  className?: string;
};

export function PolaroidFrame({ frame, priority = false, className }: PolaroidFrameProps) {
  if (!frame.media) return null;

  return (
    <div className={cn("absolute origin-center", slotClasses[frame.slot], className)}>
      <figure
        className={cn(
          "rounded-[0.65rem] bg-ivory-100 p-2 pb-8 shadow-[0_18px_50px_rgba(11,18,32,0.35)] ring-1 ring-navy-950/5 sm:p-2.5 sm:pb-10",
          "motion-safe:animate-[mirori-float_7s_ease-in-out_infinite]",
          floatDelay[frame.slot],
        )}
      >
        <CmsImage
          media={frame.media}
          fill
          priority={priority}
          sizes="(max-width: 768px) 55vw, 28vw"
          className="aspect-[3/4] w-full rounded-[0.35rem]"
          imageClassName="rounded-[0.35rem]"
        />
        {frame.caption ? (
          <figcaption className="mt-3 px-1 text-center font-script text-lg text-navy-800 sm:text-xl">
            {frame.caption}
          </figcaption>
        ) : (
          <span className="mt-3 block h-5" aria-hidden />
        )}
      </figure>
    </div>
  );
}
