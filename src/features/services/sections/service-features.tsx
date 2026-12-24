import type { FeatureItemContent } from "@/types/content";

type Props = {
  heading?: string;
  description?: string;
  items: FeatureItemContent[];
  tone?: "light" | "cream";
};

export function ServiceFeatures({
  heading = "Features & inclusions",
  description,
  items,
  tone = "cream",
}: Props) {
  if (items.length === 0) return null;

  return (
    <section className={tone === "cream" ? "bg-pale-blue py-16 sm:py-20" : "bg-soft-white py-16 sm:py-20"}>
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl text-navy-900 sm:text-4xl">{heading}</h2>
          {description ? <p className="mt-4 text-muted">{description}</p> : null}
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
