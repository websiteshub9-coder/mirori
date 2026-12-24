import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";
import type { StepItemContent } from "@/types/content";

import { ExperienceIcon } from "./experience-icon";

type Props = {
  heading?: string | null;
  description?: string | null;
  steps: StepItemContent[];
};

export function ExperienceSteps({ heading, description, steps }: Props) {
  const items = steps.filter((step) => step?.title?.trim());
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="experience-steps-heading"
      className="relative overflow-hidden bg-pale-blue py-16 sm:py-20"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-[100%] bg-soft-white" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-turquoise/12 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-neon/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <Reveal className="text-center">
          <h2
            id="experience-steps-heading"
            className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl lg:text-[2.75rem]"
          >
            {heading?.trim() || "How it works"}
          </h2>
          {description?.trim() ? (
            <p className="mx-auto mt-4 max-w-2xl font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {description}
            </p>
          ) : null}
        </Reveal>

        <ol
          className={cn(
            "mt-10 grid gap-5 sm:mt-12 md:gap-6",
            items.length === 4
              ? "md:grid-cols-2 lg:grid-cols-4"
              : items.length >= 3
                ? "md:grid-cols-3"
                : items.length === 2
                  ? "md:grid-cols-2"
                  : "mx-auto max-w-md",
          )}
        >
          {items.map((step, index) => {
            const number = step.stepNumber ?? index + 1;
            const isLast = index === items.length - 1;
            const stacked = items.length === 4;
            return (
              <Reveal
                key={`${step.title}-${index}`}
                as="li"
                delayMs={index * 110}
                className="relative h-full"
              >
                <article
                  className={cn(
                    "flex h-full items-start gap-4 rounded-[1.25rem] border border-white/80 bg-white/75 p-5 shadow-[0_12px_30px_rgba(16,38,75,0.06)] backdrop-blur-sm sm:p-6",
                    stacked && "lg:flex-col lg:gap-5",
                  )}
                >
                  <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cta-gradient font-sans text-base font-semibold text-navy-950 shadow-[0_8px_18px_rgba(70,101,240,0.25)]">
                    <span aria-hidden>{number}</span>
                    {step.iconKey ? (
                      <span className="absolute -right-1.5 -bottom-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-neon ring-1 ring-turquoise/30">
                        <ExperienceIcon iconKey={step.iconKey} className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-heading text-xl leading-snug font-medium text-neon">
                      <span className="sr-only">{`Step ${number}: `}</span>
                      {step.title}
                    </h3>
                    {step.description ? (
                      <p className="mt-1.5 font-sans text-sm leading-relaxed text-secondary-text sm:text-[0.95rem]">
                        {step.description}
                      </p>
                    ) : null}
                  </div>
                </article>
                {!isLast && items.length >= 3 ? (
                  <span
                    aria-hidden
                    className="absolute top-1/2 -right-5 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-neon shadow-[var(--shadow-soft)] ring-1 ring-subtle-border lg:inline-flex"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                ) : null}
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
