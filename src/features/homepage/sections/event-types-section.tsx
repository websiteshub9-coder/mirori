import { SectionHeading } from "@/components/sections/section-heading";
import type { FeatureItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: FeatureItemContent[];
};

export function EventTypesSectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <SectionHeading heading={section.heading} description={section.description} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li
              key={item.title}
              className="rounded-[1rem] border border-subtle-border bg-white px-5 py-6 shadow-[var(--shadow-soft)]"
            >
              <h3 className="font-heading text-2xl text-navy-900">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
