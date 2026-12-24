import type { StepItemContent } from "@/types/content";

type Props = {
  steps: StepItemContent[];
};

export function ServiceHowItWorks({ steps }: Props) {
  if (steps.length === 0) return null;

  return (
    <section className="bg-pale-blue py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="text-center font-heading text-3xl text-navy-900 sm:text-4xl">
          How it works
        </h2>
        <ol className="mt-12 grid gap-8 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li key={`${step.stepNumber ?? index}-${step.title}`} className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-turquoise/40 bg-white font-serif text-2xl text-neon shadow-[var(--shadow-soft)]">
                {step.stepNumber ?? index + 1}
              </div>
              <h3 className="mt-5 font-heading text-2xl text-navy-900">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
