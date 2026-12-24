import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";
import type { FeatureItemContent } from "@/types/content";

import { ExperienceIcon } from "./experience-icon";

type Props = {
  heading?: string | null;
  items: FeatureItemContent[];
};

export function ExperienceBenefitsStrip({ heading, items }: Props) {
  const benefits = items.filter((item) => item?.title?.trim());
  if (benefits.length === 0) return null;

  return (
    <section
      aria-labelledby="experience-benefits-heading"
      className="relative z-10 -mt-12 px-6 sm:-mt-14 lg:-mt-16 lg:px-10"
    >
      <h2 id="experience-benefits-heading" className="sr-only">
        {heading?.trim() || "Why guests love it"}
      </h2>
      <Reveal className="mx-auto w-full max-w-[var(--width-wide)]">
        <ul
          className={cn(
            "grid grid-cols-1 gap-x-6 gap-y-5 rounded-[1.5rem] border border-white/80 bg-white/90 p-6 backdrop-blur-md sm:grid-cols-2 sm:p-7",
            "shadow-[0_18px_44px_rgba(16,38,75,0.09),inset_0_1px_0_rgba(255,255,255,0.9)]",
            benefits.length >= 4 && "lg:grid-cols-4 lg:gap-0 lg:px-2 lg:py-6",
            benefits.length === 3 && "lg:grid-cols-3 lg:gap-0 lg:px-2 lg:py-6",
          )}
        >
          {benefits.map((item, index) => (
            <li
              key={`${item.title}-${index}`}
              className={cn(
                "flex items-start gap-4 lg:px-6",
                index > 0 && "lg:border-l lg:border-subtle-border",
              )}
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-turquoise/15 to-neon/10 text-neon ring-1 ring-turquoise/25">
                <ExperienceIcon iconKey={item.iconKey} className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h3 className="font-heading text-[1.08rem] leading-snug font-semibold text-navy-text">
                  {item.title}
                </h3>
                {item.description ? (
                  <p className="mt-1 font-sans text-sm leading-relaxed text-secondary-text">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
