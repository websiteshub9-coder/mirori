import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { TestimonialCarouselCard } from "@/features/homepage/components/testimonial-carousel-card";
import { cn } from "@/lib/utils/cn";
import type { HomepageSectionContent, TestimonialContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  testimonials: TestimonialContent[];
};

/**
 * Premium homepage testimonials — continuous left-to-right CSS carousel.
 * Content is CMS-driven; empty catalogues hide the section entirely.
 */
export function TestimonialsSectionView({ section, testimonials }: Props) {
  const items = testimonials
    .filter((item) => item.authorName?.trim() && item.quote?.trim())
    .slice()
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  if (items.length === 0) return null;

  const heading = section.heading?.trim() || "Kind Words, Lasting Impressions.";
  const description =
    section.description?.trim() ||
    "Real experiences from the people who make every Mirori moment special.";

  // Densify short catalogues so the track stays visually continuous
  const trackItems =
    items.length > 0 && items.length < 4 ? [...items, ...items] : items;

  return (
    <section
      aria-label={heading}
      className="relative overflow-hidden border-t border-subtle-border/60 bg-soft-white py-14 sm:py-16 lg:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_10%_20%,rgba(64,224,208,0.12),transparent_55%),radial-gradient(60%_70%_at_90%_80%,rgba(87,206,235,0.14),transparent_50%),radial-gradient(50%_60%_at_50%_100%,rgba(70,101,240,0.08),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 left-[-8%] h-48 w-[42%] rounded-full bg-turquoise/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 right-[-6%] h-40 w-[36%] rounded-full bg-neon/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <Reveal>
          <SectionHeading
            heading={heading}
            description={description}
            align="center"
            className="mx-auto"
          />
        </Reveal>
      </div>

      <div className="relative mt-10 sm:mt-12">
        {/* Screen-reader source of truth — unique items only */}
        <ul className="sr-only">
          {items.map((item) => (
            <li key={`sr-${item._id}`}>
              <p>{item.authorName}</p>
              <blockquote>{item.quote}</blockquote>
            </li>
          ))}
        </ul>

        <div className="mirori-testimonial-carousel" aria-hidden>
          <div className="mirori-testimonial-carousel-track">
            <CarouselGroup items={trackItems} />
            <CarouselGroup items={trackItems} clone />
          </div>
        </div>
      </div>
    </section>
  );
}

function CarouselGroup({
  items,
  clone = false,
}: {
  items: TestimonialContent[];
  clone?: boolean;
}) {
  return (
    <div
      className={cn(
        "mirori-testimonial-carousel-group flex shrink-0 items-stretch gap-5 sm:gap-6",
        clone && "mirori-testimonial-carousel-clone",
      )}
    >
      {items.map((item, index) => (
        <TestimonialCarouselCard
          key={`${clone ? "clone" : "main"}-${item._id}-${index}`}
          testimonial={item}
        />
      ))}
      <span aria-hidden className="inline-block w-5 shrink-0 sm:w-6" />
    </div>
  );
}
