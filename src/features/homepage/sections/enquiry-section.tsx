import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import { proposedRoutes } from "@/config/routes";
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
  const reassurance = section.trustItems?.length ? section.trustItems : HOMEPAGE_REASSURANCE;
  const submitLabel = section.cta?.label?.trim() || "Get a Quote →";

  return (
    <section className="relative overflow-hidden border-t border-subtle-border/60 bg-soft-white py-14 sm:py-16 lg:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_8%_0%,rgba(64,224,208,0.12),transparent_55%),radial-gradient(45%_45%_at_92%_18%,rgba(87,206,235,0.1),transparent_50%)]"
      />

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-start lg:gap-14 lg:px-10">
        <Reveal className="lg:pt-2">
          <p className="font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise-deep uppercase">
            {section.eyebrow?.trim() || "Get a quote"}
          </p>
          <h2 className="mt-4 max-w-xl font-heading text-4xl leading-[1.12] font-medium text-navy-text sm:text-5xl">
            {lead}{" "}
            {emphasis ? (
              <span className="font-heading font-medium text-brand-gradient italic">
                {emphasis}
              </span>
            ) : null}
          </h2>
          <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text sm:text-[1.05rem]">
            {description}
          </p>

          <ul className="mt-8 space-y-4">
            {reassurance.map((item, index) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 font-sans text-sm font-semibold tracking-[0.12em] text-turquoise-deep">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-sans text-sm font-semibold tracking-[0.08em] text-navy-text uppercase">
                    {item.title}
                  </p>
                  <p className="mt-1 max-w-sm font-sans text-sm leading-relaxed text-secondary-text">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-8 font-sans text-sm text-secondary-text">
            Need more detail?{" "}
            <Link
              href={proposedRoutes.contact}
              className="font-semibold text-neon underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
            >
              Use the full event enquiry form
            </Link>
            .
          </p>
        </Reveal>

        <Reveal delayMs={100}>
          <EnquiryForm
            services={services}
            intro={null}
            turnstileSiteKey={turnstileSiteKey}
            submitLabel={submitLabel}
            variant="homepage"
            formText={{
              eyebrow: section.formEyebrow,
              title: section.formIntro,
              description: section.supportingText,
            }}
          />
        </Reveal>
      </div>
    </section>
  );
}

const HOMEPAGE_REASSURANCE = [
  {
    title: "Quick response",
    description: "Share a few details and Mirori will follow up with tailored options.",
  },
  {
    title: "No obligation",
    description: "Quotes are based on your event — nothing is confirmed until you’re ready.",
  },
] as const;

function splitMiroriHeading(heading: string): [string, string | null] {
  const match = heading.match(/^(.*?)(Mirori\.?)$/i);
  if (match?.[1] && match[2]) {
    return [match[1].trim(), match[2]];
  }
  return [heading, null];
}
