import type { FeatureItemContent } from "@/types/content";

type Props = {
  items: FeatureItemContent[];
};

export function ServiceBenefits({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="border-y border-subtle-border bg-pale-blue py-14 text-navy-text sm:py-16">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="font-heading text-3xl font-medium text-navy-text sm:text-4xl">
          Why guests love it
        </h2>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.title} className="border-t border-turquoise/50 pt-4">
              <h3 className="font-heading text-xl text-navy-text">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 font-sans text-sm leading-relaxed text-secondary-text">
                  {item.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
