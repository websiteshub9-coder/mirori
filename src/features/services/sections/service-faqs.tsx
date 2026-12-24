import { faqAnswerText } from "@/lib/content/portable-text";
import type { FaqContent } from "@/types/content";

type Props = {
  faqs: FaqContent[];
};

export function ServiceFaqs({ faqs }: Props) {
  if (faqs.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 lg:px-10">
        <h2 className="text-center font-heading text-3xl text-navy-900 sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 space-y-3">
          {faqs.map((faq) => {
            const answer = faqAnswerText(faq);
            if (!answer) return null;
            return (
              <details
                key={faq._id}
                className="group rounded-[0.9rem] border border-subtle-border bg-white px-5 py-4 shadow-[var(--shadow-soft)] open:shadow-[var(--shadow-elevated)]"
              >
                <summary className="cursor-pointer list-none font-medium text-navy-900 marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
                  <span className="flex items-center justify-between gap-4">
                    {faq.question}
                    <span className="text-neon transition group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{answer}</p>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
