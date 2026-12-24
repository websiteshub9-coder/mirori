import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import type { CtaContent } from "@/types/content";

type Props = {
  /** Unique per page; used for the heading id and the SVG gradient id. */
  idPrefix: string;
  heading: string;
  description?: string | null;
  cta?: CtaContent | null;
  /** Optional outlined button beside the primary one. */
  secondaryCta?: CtaContent | null;
};

/** Navy closing banner with brand glows, a primary enquiry button and an optional secondary one. */
export function ClosingCtaBanner({ idPrefix, heading, description, cta, secondaryCta }: Props) {
  const headingId = `${idPrefix}-closing-heading`;
  const waveId = `${idPrefix}-closing-wave`;

  return (
    <section aria-labelledby={headingId} className="bg-soft-white px-4 pb-16 sm:px-6 sm:pb-20 lg:px-10">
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
                <linearGradient id={waveId} x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#40e0d0" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#59d2fe" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#4665f0" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <path d="M0 90c240-60 480-60 720-10s480 60 720 0v80H0z" fill={`url(#${waveId})`} />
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
            id={headingId}
            className="mx-auto max-w-3xl font-heading text-3xl leading-tight font-medium sm:text-4xl lg:text-5xl"
          >
            {heading}
          </h2>
          {description ? (
            <p className="mx-auto mt-4 max-w-2xl font-sans text-base leading-relaxed text-white/80 sm:text-lg">
              {description}
            </p>
          ) : null}
          {cta || secondaryCta ? (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {cta ? (
                <ButtonLink
                  cta={{ ...cta, style: "primary" }}
                  tone="onDark"
                  className="mirori-velvet-cta min-h-12 px-8"
                />
              ) : null}
              {secondaryCta ? (
                <ButtonLink
                  cta={{ ...secondaryCta, style: "secondary" }}
                  tone="onDark"
                  className="min-h-12 px-7"
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
