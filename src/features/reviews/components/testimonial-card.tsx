import type { TestimonialContent } from "@/types/content";

type Props = {
  testimonial: TestimonialContent;
  featured?: boolean;
  fixtureSample?: boolean;
};

export function TestimonialCard({
  testimonial,
  featured = false,
  fixtureSample = false,
}: Props) {
  const isFixture =
    fixtureSample ||
    testimonial._id.startsWith("dev-") ||
    /fixture/i.test(testimonial.authorName) ||
    /fixture/i.test(testimonial.quote);

  return (
    <article
      className={`rounded-[1.1rem] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5 ${featured ? "lg:p-8" : ""}`}
    >
      {isFixture ? (
        <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase">
          Development fixture — not a genuine review
        </p>
      ) : null}
      {typeof testimonial.rating === "number" ? (
        <p
          className={`text-sm font-medium text-gold-600 ${isFixture ? "mt-2" : ""}`}
          aria-label={`Rated ${testimonial.rating} out of 5`}
        >
          {"★".repeat(Math.max(0, Math.min(5, testimonial.rating)))}
        </p>
      ) : null}
      <blockquote
        className={`font-serif leading-relaxed text-navy-900 ${featured ? "mt-4 text-2xl sm:text-3xl" : "mt-3 text-xl"}`}
      >
        “{testimonial.quote}”
      </blockquote>
      <p className="mt-5 text-sm font-medium text-navy-800">{testimonial.authorName}</p>
      {testimonial.eventType ? (
        <p className="mt-1 text-xs tracking-wide text-muted uppercase">{testimonial.eventType}</p>
      ) : null}
    </article>
  );
}