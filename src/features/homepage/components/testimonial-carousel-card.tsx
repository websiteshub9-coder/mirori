import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { TestimonialContent } from "@/types/content";

type Props = {
  testimonial: TestimonialContent;
  className?: string;
};

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.charAt(0)}${parts[parts.length - 1]!.charAt(0)}`.toUpperCase();
}

function roleLine(testimonial: TestimonialContent): string | null {
  const designation = testimonial.designation?.trim();
  const company = testimonial.company?.trim();
  if (designation && company) return `${designation} @ ${company}`;
  if (designation) return designation;
  if (company) return company;
  if (testimonial.eventType?.trim()) {
    return testimonial.eventType.replace(/^\w/, (c) => c.toUpperCase());
  }
  return null;
}

function isSafeExternalUrl(url: string | null | undefined): url is string {
  if (!url?.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function TestimonialCarouselCard({ testimonial, className }: Props) {
  const name = testimonial.authorName.trim();
  const role = roleLine(testimonial);
  const rating =
    typeof testimonial.rating === "number"
      ? Math.max(1, Math.min(5, Math.round(testimonial.rating)))
      : null;
  const externalUrl = isSafeExternalUrl(testimonial.externalUrl)
    ? testimonial.externalUrl.trim()
    : null;
  const ctaLabel = testimonial.ctaLabel?.trim() || "Read Case Study";
  const hasPortrait = Boolean(testimonial.customerImage);

  return (
    <article
      className={cn(
        "mirori-testimonial-card group relative flex w-[min(34rem,88vw)] shrink-0 flex-col overflow-hidden rounded-[1.75rem] sm:w-[min(40rem,85vw)] lg:w-[42rem] lg:flex-row",
        "border border-white/80 bg-gradient-to-br from-white/92 via-white/88 to-pale-blue/70",
        "shadow-[0_18px_48px_rgba(16,38,75,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]",
        "backdrop-blur-md transition-[transform,box-shadow,border-color] duration-300 ease-[var(--motion-ease)]",
        "hover:-translate-y-1 hover:border-turquoise/35 hover:shadow-[0_24px_56px_rgba(70,101,240,0.12)]",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      {/* Soft wave wash — decorative only */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(80%_120%_at_90%_100%,rgba(64,224,208,0.16),transparent_55%),radial-gradient(70%_100%_at_70%_100%,rgba(70,101,240,0.1),transparent_50%)]"
      />

      {/* Portrait */}
      <div className="relative z-[1] shrink-0 p-3 sm:p-3.5 lg:w-[34%] lg:self-stretch lg:p-4">
        <div className="relative h-52 overflow-hidden rounded-[1.25rem] sm:h-56 lg:h-full lg:min-h-[17.5rem]">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-2 rounded-[1.4rem] bg-[radial-gradient(circle_at_50%_60%,rgba(64,224,208,0.28),transparent_68%)] opacity-80 blur-md"
          />
          {hasPortrait ? (
            <CmsImage
              media={testimonial.customerImage}
              fill
              sizes="(max-width: 1024px) 88vw, 280px"
              className="relative z-[1] h-full w-full rounded-[1.25rem]"
              imageClassName="object-cover object-center transition duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div
              aria-hidden
              className="relative z-[1] flex h-full w-full items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-turquoise/25 via-sky/20 to-neon/25"
            >
              <span className="font-sans text-4xl font-semibold tracking-wide text-navy-text/70 sm:text-5xl">
                {initialsFromName(name)}
              </span>
            </div>
          )}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 z-[2] h-[48%] rounded-b-[1.25rem] bg-gradient-to-t from-navy-950/70 via-navy-950/25 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 z-[3] flex items-end gap-2.5 p-3.5 sm:p-4">
            <span
              aria-hidden
              className="mb-0.5 h-9 w-[3px] shrink-0 rounded-full bg-gradient-to-b from-turquoise to-neon sm:h-10"
            />
            <div className="min-w-0">
              <p className="truncate font-sans text-sm font-semibold text-white sm:text-[0.95rem]">
                {name}
              </p>
              {role ? (
                <p className="mt-0.5 truncate font-sans text-xs text-white/85 sm:text-[0.8rem]">
                  {role}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Quote content */}
      <div className="relative z-[1] flex flex-1 flex-col justify-between gap-5 px-5 pt-2 pb-5 sm:px-6 sm:pt-3 sm:pb-6 lg:pl-2 lg:pr-7 lg:pt-5 lg:pb-7">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-sans text-[0.7rem] font-bold tracking-[0.18em] text-navy-text uppercase">
              Mirori
            </span>
            <span aria-hidden className="text-subtle-border">
              —
            </span>
            <span className="font-sans text-[0.7rem] font-medium tracking-[0.06em] text-secondary-text">
              Client Testimonial
            </span>
          </div>

          {rating ? (
            <p
              className="mt-3 flex items-center gap-1 text-turquoise"
              aria-label={`Rated ${rating} out of 5`}
            >
              {Array.from({ length: 5 }, (_, index) => (
                <StarIcon key={index} filled={index < rating} />
              ))}
            </p>
          ) : null}

          <div className="relative mt-4">
            <span
              aria-hidden
              className="pointer-events-none absolute -top-3 -right-1 font-serif text-6xl leading-none text-turquoise/20 select-none sm:text-7xl"
            >
              ”
            </span>
            <blockquote className="relative font-sans text-[0.95rem] leading-relaxed text-navy-text sm:text-base">
              <span aria-hidden className="text-turquoise">
                “
              </span>
              {testimonial.quote.trim()}
              <span aria-hidden className="text-turquoise">
                ”
              </span>
            </blockquote>
          </div>
        </div>

        {externalUrl ? (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex w-fit items-center gap-2 rounded-full border border-turquoise/45 bg-turquoise/8 px-4 py-2",
              "font-sans text-xs font-semibold tracking-[0.04em] text-navy-text uppercase",
              "transition-[background-color,border-color,transform] duration-300 ease-[var(--motion-ease)]",
              "hover:border-turquoise/70 hover:bg-turquoise/14",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
              "group/cta",
            )}
          >
            <span className="inline-flex items-center gap-1.5 transition-transform duration-300 group-hover/cta:translate-x-0.5 motion-reduce:transition-none">
              {ctaLabel.includes("→") ? ctaLabel : `${ctaLabel} →`}
            </span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={cn("h-4 w-4", filled ? "text-turquoise" : "text-subtle-border")}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M10 1.8l2.35 4.76 5.25.76-3.8 3.7.9 5.22L10 13.7l-4.7 2.54.9-5.22-3.8-3.7 5.25-.76L10 1.8z"
      />
    </svg>
  );
}
