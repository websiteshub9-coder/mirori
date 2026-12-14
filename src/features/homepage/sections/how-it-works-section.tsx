import { SectionHeading } from "@/components/sections/section-heading";
import type { HomepageSectionContent, StepItemContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  steps: StepItemContent[];
};

export function HowItWorksSectionView({ section, steps }: Props) {
  if (steps.length === 0) return null;

  return (
    <section className="bg-ivory-100 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <SectionHeading
          heading={section.heading}
          description={section.description}
          align="center"
          className="mx-auto"
        />
        <ol className="mt-12 grid gap-8 lg:grid-cols-3 lg:gap-6">
          {steps.map((step, index) => (
            <li key={`${step.stepNumber ?? index}-${step.title}`} className="relative text-center">
              {index < steps.length - 1 ? (
                <span
                  className="pointer-events-none absolute top-8 right-[-1.25rem] hidden text-gold-500 lg:block"
                  aria-hidden
                >
                  →
                </span>
              ) : null}
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold-500/40 bg-white font-serif text-2xl text-gold-600 shadow-[var(--shadow-soft)]">
                {step.stepNumber ?? index + 1}
              </div>
              <h3 className="mt-5 font-serif text-2xl text-navy-900">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
