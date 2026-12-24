import type { TestimonialContent } from "@/types/content";

type Props = {
  testimonial: TestimonialContent;
  featured?: boolean;
  fixtureSample?: boolean;
};

function isSafeExternalUrl(url: string | null | undefined): url is string {
  if (!url?.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function TestimonialCard({
  testimonial,
  featured = false,
}: Props) {
  const externalUrl = isSafeExternalUrl(testimonial.externalUrl)
    ? testimonial.externalUrl.trim()
    : null;
  const ctaLabel = testimonial.ctaLabel?.trim() || "Read more";

  const body = (
    <>
      {typeof testimonial.rating === "number" ? (
        <p
          className="text-sm font-medium text-neon"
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
      {testimonial.designation || testimonial.company ? (
        <p className="mt-1 text-xs text-secondary-text">
          {[testimonial.designation?.trim(), testimonial.company?.trim()]
            .filter(Boolean)
            .join(" · ")}
        </p>
      ) : testimonial.eventType ? (
        <p className="mt-1 text-xs tracking-wide text-muted uppercase">{testimonial.eventType}</p>
      ) : null}
      {externalUrl ? (
        <p className="mt-4 text-sm font-medium text-turquoise-deep">{ctaLabel} →</p>
      ) : null}
    </>
  );

  const className = `rounded-[1.1rem] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-subtle-border/80 transition-[transform,box-shadow,ring-color] duration-[var(--motion-fast)] ease-[var(--motion-ease)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] hover:ring-turquoise/30 ${featured ? "lg:p-8" : ""} ${externalUrl ? "block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon" : ""}`;

  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {body}
      </a>
    );
  }

  return <article className={className}>{body}</article>;
}