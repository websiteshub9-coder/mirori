"use client";

import { useMemo, useState } from "react";

import { faqAnswerText } from "@/lib/content/portable-text";
import { cn } from "@/lib/utils/cn";
import type { FaqContent } from "@/types/content";

type Props = {
  faqs: FaqContent[];
};

function categoryLabel(key: string): string {
  if (key === "all") return "All";
  return key
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function FaqAccordion({ faqs }: Props) {
  const categories = useMemo(() => {
    const keys = new Set<string>();
    for (const faq of faqs) {
      const cat = faq.category?.trim();
      if (cat) keys.add(cat);
    }
    return Array.from(keys).sort();
  }, [faqs]);

  const showTabs = categories.length > 1;
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const visible = useMemo(() => {
    if (!showTabs || activeCategory === "all") return faqs;
    return faqs.filter((faq) => faq.category?.trim() === activeCategory);
  }, [activeCategory, faqs, showTabs]);

  if (faqs.length === 0) {
    return (
      <p className="text-base text-muted">
        No published FAQs yet. Contact Mirori directly with your question.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {showTabs ? (
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="FAQ categories"
        >
          {["all", ...categories].map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeCategory === key}
              onClick={() => setActiveCategory(key)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
                activeCategory === key
                  ? "bg-navy-900 text-ivory-50"
                  : "bg-white text-navy-900 ring-1 ring-navy-950/10 hover:ring-gold-500/50",
              )}
            >
              {categoryLabel(key)}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="divide-y divide-ivory-200 rounded-[1.1rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5">
        {visible.map((faq) => {
          const answer = faqAnswerText(faq);
          return (
            <li key={faq._id}>
              <details className="group px-5 py-4 sm:px-6">
                <summary className="cursor-pointer list-none font-serif text-lg text-navy-900 marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:text-xl">
                  <span className="flex items-start justify-between gap-4">
                    <span>{faq.question}</span>
                    <span
                      className="mt-1 shrink-0 text-gold-600 transition group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </span>
                </summary>
                {answer ? (
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-muted sm:text-base">
                    {answer}
                  </p>
                ) : null}
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}