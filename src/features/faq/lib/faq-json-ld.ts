import { getSiteUrl } from "@/config/site";
import { faqAnswerText } from "@/lib/content/portable-text";
import { proposedRoutes } from "@/config/routes";
import type { FaqContent } from "@/types/content";

/** FAQPage structured data from rendered Q&A text only. */
export function buildFaqPageJsonLd(faqs: FaqContent[]) {
  const url = new URL(proposedRoutes.faq, getSiteUrl()).toString();

  const mainEntity = faqs
    .map((faq) => {
      const question = faq.question?.trim();
      const answer = faqAnswerText(faq).trim();
      if (!question || !answer) return null;
      return {
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      };
    })
    .filter(Boolean);

  if (mainEntity.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url,
    mainEntity,
  };
}