import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { resolveClosingCta } from "@/features/services/lib/experience-page";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ExperienceClosingCta({ service }: Props) {
  const closing = resolveClosingCta(service);

  return (
    <section aria-labelledby="experience-closing-heading" className="bg-soft-white px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10">
      <Reveal className="mx-auto w-full max-w-[var(--width-wide)]">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy-950 px-6 py-14 text-center text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-16 lg:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-turquoise/25 blur-3xl" />
            <div className="absolute -right-24 -bottom-32 h-80 w-80 rounded-full bg-neon/35 blur-3xl" />
            <svg
              className="mirori-hero-wave-left absolute inset-x-0 bottom-0 h-28 w-full sm:h-36"
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="experience-closing-wave" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#40e0d0" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#59d2fe" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#4665f0" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <path d="M0 90c240-60 480-60 720-10s480 60 720 0v80H0z" fill="url(#experience-closing-wave)" />
              <path
                d="M0 120c260-40 520-36 760 0s460 30 680-10"
                fill="none"
                stroke="#52dce0"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <h2
            id="experience-closing-heading"
            className="mx-auto max-w-3xl font-serif text-3xl leading-tight font-medium sm:text-4xl lg:text-5xl"
          >
            {closing.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl font-sans text-base leading-relaxed text-white/80 sm:text-lg">
            {closing.description}
          </p>
          <div className="mt-8 flex justify-center">
            <ButtonLink
              cta={{ ...closing.cta, style: "primary" }}
              tone="onDark"
              className="mirori-velvet-cta min-h-12 px-8"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
