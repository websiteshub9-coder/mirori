import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import type { HomepageSectionContent, ServiceCardContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  services: ServiceCardContent[];
  turnstileSiteKey?: string | null;
};

export function EnquirySectionView({
  section,
  services,
  turnstileSiteKey = null,
}: Props) {
  const heading = section.heading?.trim() || "Plan Your Event with Mirori.";
  const description =
    section.description?.trim() ||
    "Tell us about your event and we'll get back to you with a quote.";
  const [lead, emphasis] = splitMiroriHeading(heading);

  const submitLabel = section.cta?.label?.trim() || "Get a Quote →";

  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14 lg:px-10">
        <div className="lg:pt-2">
          <h2 className="font-serif text-4xl leading-[1.15] font-medium text-navy-text sm:text-5xl">
            {lead}{" "}
            {emphasis ? (
              <span className="font-serif font-medium text-brand-gradient italic">{emphasis}</span>
            ) : null}
          </h2>
          <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text">
            {description}
          </p>
        </div>
        <EnquiryForm
          services={services}
          intro={null}
          turnstileSiteKey={turnstileSiteKey}
          submitLabel={submitLabel}
        />
      </div>
    </section>
  );
}

function splitMiroriHeading(heading: string): [string, string | null] {
  const match = heading.match(/^(.*?)(Mirori\.?)$/i);
  if (match?.[1] && match[2]) {
    return [match[1].trim(), match[2]];
  }
  return [heading, null];
}
