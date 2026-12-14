import type { TestimonialContent } from "@/types/content";

type Props = {
  testimonials: TestimonialContent[];
};

export function ServiceTestimonials({ testimonials }: Props) {
  const approved = testimonials.filter(
    (item) => !item.approvalStatus || item.approvalStatus === "approved",
  );
  if (approved.length === 0) return null;

  return (
    <section className="bg-ivory-100 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="font-serif text-3xl text-navy-900 sm:text-4xl">Guest words</h2>
        <ul className="mt-10 grid gap-5 lg:grid-cols-2">
          {approved.map((item) => (
            <li
              key={item._id}
              className="rounded-[1.1rem] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5"
            >
              {typeof item.rating === "number" ? (
                <p className="text-sm font-medium text-gold-600" aria-label={`Rated ${item.rating} out of 5`}>
                  {"★".repeat(Math.max(0, Math.min(5, item.rating)))}
                </p>
              ) : null}
              <blockquote className="mt-3 font-serif text-xl leading-relaxed text-navy-900">
                “{item.quote}”
              </blockquote>
              <p className="mt-5 text-sm font-medium text-navy-800">{item.authorName}</p>
              {item.eventType ? (
                <p className="mt-1 text-xs tracking-wide text-muted uppercase">{item.eventType}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
