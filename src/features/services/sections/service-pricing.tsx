import { ButtonLink } from "@/components/ui/button-link";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type { CtaContent, PricingContent } from "@/types/content";

type Props = {
  pricing?: PricingContent | null;
  startingPriceLabel?: string | null;
  slug: string;
  cta?: CtaContent | null;
};

export function ServicePricing({ pricing, startingPriceLabel, slug, cta }: Props) {
  const label = resolvePriceLabel(pricing) || startingPriceLabel?.trim() || null;
  if (!label && !pricing?.pricingExplanation?.trim()) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 text-center lg:px-10">
        <h2 className="font-heading text-3xl text-navy-900 sm:text-4xl">Pricing</h2>
        {label ? (
          <p className="mt-5 font-serif text-4xl text-neon sm:text-5xl">{label}</p>
        ) : null}
        {pricing?.pricingExplanation ? (
          <p className="mt-4 text-base leading-relaxed text-muted">{pricing.pricingExplanation}</p>
        ) : (
          <p className="mt-4 text-base leading-relaxed text-muted">
            Enquire for a tailored quote. Public prices appear only when Mirori publishes them.
          </p>
        )}
        <div className="mt-8 flex justify-center">
          <ButtonLink
            cta={
              cta ?? {
                label: "Get a Quote",
                href: enquiryHrefForService(slug),
                style: "primary",
              }
            }
            tone="onLight"
          />
        </div>
      </div>
    </section>
  );
}
