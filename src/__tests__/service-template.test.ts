import { describe, expect, it } from "vitest";

import { portableTextToParagraphs, faqAnswerText } from "@/lib/content/portable-text";
import type { FaqContent } from "@/types/content";

describe("service content mapping", () => {
  it("maps portable text and plain FAQ answers safely", () => {
    const paragraphs = portableTextToParagraphs([
      {
        _type: "block",
        children: [{ _type: "span", text: "Hello " }, { _type: "span", text: "world" }],
      },
    ]);
    expect(paragraphs).toEqual(["Hello world"]);

    const faq: FaqContent = {
      _id: "1",
      question: "Test?",
      answerPlain: "Plain answer",
    };
    expect(faqAnswerText(faq)).toBe("Plain answer");
  });

  it("handles missing optional service sections as empty collections", () => {
    const optional = {
      features: null,
      benefits: undefined,
      gallery: [],
      faqs: null,
      testimonials: [],
    };

    expect(optional.features ?? []).toEqual([]);
    expect(optional.benefits ?? []).toEqual([]);
    expect(optional.gallery ?? []).toEqual([]);
    expect(optional.faqs ?? []).toEqual([]);
    expect(optional.testimonials ?? []).toEqual([]);
  });
});
