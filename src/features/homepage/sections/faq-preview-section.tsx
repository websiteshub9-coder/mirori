import { SectionHeading } from "@/components/sections/section-heading";
import type { FaqContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  faqs: FaqContent[];
};

export function FaqPreviewSectionView({ section, faqs }: Props) {
  if (faqs.length === 0) return null;

  return (
    <section className="bg-ivory-100 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 lg:px-10">
        <SectionHeading
          heading={section.heading}
          description={section.description}
          cta={section.cta}
          align="center"
          className="mx-auto"
        />
        <div className="mt-10 space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq._id}
              className="group rounded-[0.9rem] border border-ivory-200 bg-white px-5 py-4 shadow-[var(--shadow-soft)] open:shadow-[var(--shadow-elevated)]"
            >
              <summary className="cursor-pointer list-none font-medium text-navy-900 marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span className="text-gold-600 transition group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {faqAnswerText(faq)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function faqAnswerText(faq: FaqContent): string {
  if (faq.answerPlain?.trim()) return faq.answerPlain.trim();
  if (typeof faq.answer === "string") return faq.answer;
  if (Array.isArray(faq.answer)) {
    return faq.answer
      .map((block) => {
        if (!block || typeof block !== "object") return "";
        const children = (block as { children?: Array<{ text?: string }> }).children;
        return children?.map((child) => child.text ?? "").join("") ?? "";
      })
      .filter(Boolean)
      .join(" ");
  }
  return "";
}
