import type { FeatureItemContent } from "@/types/content";

type Props = {
  items: FeatureItemContent[];
};

export function ServiceBenefits({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="bg-navy-900 py-14 text-ivory-50 sm:py-16">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="font-serif text-3xl sm:text-4xl">Why guests love it</h2>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.title} className="border-t border-gold-500/40 pt-4">
              <h3 className="font-serif text-xl text-ivory-50">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed text-ivory-200">{item.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
