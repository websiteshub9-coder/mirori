import type { FaqContent } from "@/types/content";

/** Lightweight Portable Text → plain paragraphs (no extra dependency). */
export function portableTextToParagraphs(body: unknown): string[] {
  if (typeof body === "string") {
    const trimmed = body.trim();
    return trimmed ? [trimmed] : [];
  }
  if (!Array.isArray(body)) return [];
  return body
    .map((block) => {
      if (!block || typeof block !== "object") return "";
      const children = (block as { children?: Array<{ text?: string }> }).children;
      return children?.map((child) => child.text ?? "").join("") ?? "";
    })
    .map((text) => text.trim())
    .filter(Boolean);
}

export function faqAnswerText(faq: FaqContent): string {
  if (faq.answerPlain?.trim()) return faq.answerPlain.trim();
  if (typeof faq.answer === "string") return faq.answer;
  return portableTextToParagraphs(faq.answer).join(" ");
}
