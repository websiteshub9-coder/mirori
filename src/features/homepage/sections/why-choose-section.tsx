import type { FeatureItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: FeatureItemContent[];
};

const ICON_COLORS = ["text-turquoise", "text-aqua", "text-sky", "text-neon"] as const;

export function WhyChooseSectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  return (
    <section className="border-y border-subtle-border bg-pale-blue/60 py-12 sm:py-14">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        {section.heading ? (
          <h2 className="sr-only">{section.heading}</h2>
        ) : null}
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {items.slice(0, 4).map((item, index) => (
            <li
              key={item.title}
              className="lg:border-r lg:border-subtle-border lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
            >
              <BenefitIcon
                iconKey={item.iconKey}
                className={ICON_COLORS[index % ICON_COLORS.length]}
              />
              <p className="mt-4 font-sans text-base font-semibold text-navy-text">{item.title}</p>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed text-secondary-text">{item.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function BenefitIcon({
  iconKey,
  className,
}: {
  iconKey?: string | null;
  className?: string;
}) {
  const key = iconKey?.trim() || "sparkle";
  return (
    <span className={`inline-flex h-10 w-10 items-center justify-center ${className ?? ""}`}>
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        {key === "camera" || key === "premium" ? (
          <>
            <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
            <circle cx="12" cy="13" r="3.2" />
          </>
        ) : key === "team" || key === "users" ? (
          <>
            <circle cx="9" cy="9" r="2.5" />
            <circle cx="16" cy="10" r="2" />
            <path d="M4.5 18c.8-2.4 2.7-3.5 4.5-3.5S13 15.6 13.8 18" />
            <path d="M14 14.8c1.4-.3 2.9.2 3.8 1.7" />
          </>
        ) : key === "map" || key === "location" ? (
          <>
            <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
            <circle cx="12" cy="11" r="2.2" />
          </>
        ) : (
          <>
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M8 3v4M16 3v4M4 10h16" />
          </>
        )}
      </svg>
    </span>
  );
}
