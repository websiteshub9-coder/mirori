import { portableTextToParagraphs } from "@/lib/content/portable-text";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ServiceIntro({ service }: Props) {
  const paragraphs = portableTextToParagraphs(service.description);
  if (paragraphs.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 lg:px-10">
        <h2 className="font-heading text-3xl text-navy-900 sm:text-4xl">About this experience</h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
          {paragraphs.map((text) => (
            <p key={text.slice(0, 48)}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
