import { SectionHeading } from "@/components/sections/section-heading";
import type { HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
};

/** Lightweight Portable Text renderer without adding a dependency. */
export function RichTextSectionView({ section }: Props) {
  const paragraphs = portableTextToParagraphs(section.body);
  if (!section.heading && paragraphs.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 lg:px-10">
        <SectionHeading heading={section.heading} description={section.description} />
        <div className="mt-8 space-y-4 text-base leading-relaxed text-muted">
          {paragraphs.map((text, index) => (
            <p key={`${section._key}-${index}`}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function portableTextToParagraphs(body: unknown): string[] {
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
