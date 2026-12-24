import { stegaClean } from "next-sanity";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";
import { ExperienceIcon } from "@/features/services/sections/experience/experience-icon";
import type { FeatureItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: FeatureItemContent[];
};

const CARD_TONES = [
  {
    icon: "text-turquoise",
    well: "bg-turquoise/12 ring-turquoise/25",
    hoverBorder: "hover:border-turquoise/45",
    glow: "from-turquoise/20 via-transparent to-transparent",
  },
  {
    icon: "text-aqua",
    well: "bg-aqua/12 ring-aqua/25",
    hoverBorder: "hover:border-aqua/45",
    glow: "from-aqua/18 via-transparent to-transparent",
  },
  {
    icon: "text-sky",
    well: "bg-sky/15 ring-sky/30",
    hoverBorder: "hover:border-sky/45",
    glow: "from-sky/20 via-transparent to-transparent",
  },
  {
    icon: "text-neon",
    well: "bg-neon/10 ring-neon/25",
    hoverBorder: "hover:border-neon/40",
    glow: "from-neon/16 via-transparent to-transparent",
  },
] as const;

/**
 * Premium homepage benefits cards — CMS-driven feature items, equal-height grid.
 */
export function WhyChooseSectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  const heading = section.heading?.trim() || null;

  return (
    <section
      aria-label={heading || "Why Mirori"}
      className="relative overflow-hidden border-t border-subtle-border/60 bg-pale-blue/40 py-12 sm:py-14 lg:py-16"
    >
      <div
        aria-hidden
        className="mirori-feature-ambient pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        {heading ? (
          <Reveal>
            <p className="mb-8 text-center font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise-deep uppercase sm:mb-10">
              {heading}
            </p>
          </Reveal>
        ) : null}

        <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {items.slice(0, 4).map((item, index) => {
            const tone = CARD_TONES[index % CARD_TONES.length]!;

            return (
              <Reveal key={item.title} as="li" delayMs={index * 100} className="h-full">
                <article
                  className={cn(
                    "mirori-feature-card group relative flex h-full flex-col overflow-hidden rounded-[1.35rem]",
                    "border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-pale-blue/55",
                    "p-6 shadow-[0_14px_36px_rgba(16,38,75,0.07),inset_0_1px_0_rgba(255,255,255,0.9)]",
                    "backdrop-blur-sm sm:p-7",
                    "transition-[transform,box-shadow,border-color] duration-300 ease-[var(--motion-ease)]",
                    "motion-reduce:transition-none",
                    tone.hoverBorder,
                  )}
                >
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70 transition-opacity duration-300",
                      "group-hover:opacity-100",
                      tone.glow,
                    )}
                  />

                  <div
                    className={cn(
                      "relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.05rem] ring-1",
                      "shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]",
                      "transition-transform duration-300 ease-[var(--motion-ease)]",
                      "group-hover:scale-105 motion-reduce:group-hover:scale-100",
                      tone.well,
                      tone.icon,
                    )}
                  >
                    <BenefitIcon iconKey={item.iconKey} />
                  </div>

                  <h3 className="relative mt-5 font-sans text-[1.2rem] leading-snug font-semibold text-navy-text sm:text-[1.25rem]">
                    {item.title}
                  </h3>
                  {item.description ? (
                    <p className="relative mt-2.5 flex-1 font-sans text-[0.95rem] leading-relaxed text-secondary-text sm:text-base">
                      {item.description}
                    </p>
                  ) : null}
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Drawn larger for this section. Every other icon comes from the shared set. */
const OWN_DRAWINGS = new Set(["camera", "team", "users", "map", "location", "calendar"]);

function BenefitIcon({ iconKey }: { iconKey?: string | null }) {
  const key = stegaClean(iconKey)?.trim().toLowerCase() || "sparkle";
  if (!OWN_DRAWINGS.has(key)) return <ExperienceIcon iconKey={key} className="h-7 w-7" />;
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7 transition-transform duration-300 ease-[var(--motion-ease)] group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-y-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {key === "camera" ? (
        <>
          <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
          <circle cx="12" cy="13" r="3.2" />
        </>
      ) : key === "team" || key === "users" ? (
        <>
          <circle cx="9" cy="9" r="2.5" />
          <circle cx="16" cy="10" r="2" />
          <path d="M4.5 18c.8-2.4 2.7-3.5 4.5-3.5S13 15.6 13.8 18" />
          <path d="M14 14.8c1.4-.3 2.9.2 3.8 1.7" />
        </>
      ) : key === "map" || key === "location" ? (
        <>
          <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </>
      ) : (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </>
      )}
    </svg>
  );
}
