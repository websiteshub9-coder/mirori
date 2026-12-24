import { Reveal } from "@/components/motion/reveal";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { TrackedTelLink } from "@/components/contact/tracked-tel-link";
import { TrackedWhatsAppLink } from "@/components/contact/tracked-whatsapp-link";
import { ContactEnquiryForm } from "@/features/contact/components/contact-enquiry-form";
import type { ContactEquipmentRef } from "@/features/contact/load-contact";
import { isCanonicalServiceSlug } from "@/features/services/lib/service-slugs";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import { cn } from "@/lib/utils/cn";
import type {
  ContactPageContent,
  FeatureItemContent,
  ServiceCardContent,
  SiteSettingsContent,
  SocialLinkContent,
} from "@/types/content";

type Props = {
  page: ContactPageContent;
  siteSettings: SiteSettingsContent | null;
  services: ServiceCardContent[];
  usingFixtures?: boolean;
  initialServiceSlug?: string | null;
  equipmentItem?: ContactEquipmentRef | null;
  turnstileSiteKey?: string | null;
};

const DEFAULT_REASSURANCE: FeatureItemContent[] = [
  {
    title: "PERSONAL SERVICE",
    description: "We'll help you find the right experience for your event.",
    iconKey: "sparkle",
  },
  {
    title: "TAILORED QUOTES",
    description: "Every enquiry is reviewed based on your event requirements.",
    iconKey: "premium",
  },
  {
    title: "FRIENDLY GUIDANCE",
    description: "Not sure what you need? Tell us about your plans and we'll help.",
    iconKey: "team",
  },
];

export function ContactPageTemplate({
  page,
  siteSettings,
  usingFixtures = false,
  initialServiceSlug = null,
  equipmentItem = null,
  turnstileSiteKey = null,
}: Props) {
  const eyebrow = page.eyebrow?.trim() || "START YOUR ENQUIRY";
  const headingLead = page.headingLead?.trim() || "Tell us about";
  const headingAccent = page.headingAccent?.trim() || "your event.";
  const introduction =
    page.introduction?.trim() ||
    "Share a few details about your wedding, celebration or corporate event and the Mirori team will help you choose the right experience.";
  const reassurance =
    page.reassurancePoints?.filter((item) => item.title?.trim()) ?? DEFAULT_REASSURANCE;
  const showContactDetails = page.useSiteContactDetails !== false;
  const showSocial = page.showSocialLinks !== false;
  const socialLinks = siteSettings?.socialLinks ?? [];
  const safeService =
    initialServiceSlug && isCanonicalServiceSlug(initialServiceSlug)
      ? initialServiceSlug
      : initialServiceSlug;

  return (
    <main className="relative overflow-hidden bg-soft-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_8%_0%,rgba(64,224,208,0.12),transparent_55%),radial-gradient(45%_45%_at_92%_12%,rgba(87,206,235,0.1),transparent_50%)]"
      />

      {usingFixtures ? (
        <div className="relative border-b border-subtle-border/80 bg-pale-blue/70 px-6 py-3 text-center">
          <p className="mx-auto max-w-3xl font-sans text-sm leading-relaxed text-secondary-text">
            Client preview: this form shows the approved layout. Enquiry email delivery
            is disabled until Resend and spam protection are configured — submissions
            will not be delivered as live enquiries.
          </p>
        </div>
      ) : null}

      <section className="relative py-14 sm:py-16 lg:py-20">
        <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-12 px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-14 lg:px-10">
          <Reveal>
            <p className="font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise-deep uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-4 max-w-xl font-heading text-4xl leading-[1.12] font-medium text-navy-text sm:text-5xl lg:text-[3.25rem]">
              {headingLead}{" "}
              <span className="font-heading font-medium text-brand-gradient italic">
                {headingAccent}
              </span>
            </h1>
            <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text sm:text-[1.05rem]">
              {introduction}
            </p>

            <ol className="mt-10 space-y-5">
              {reassurance.slice(0, 3).map((item, index) => (
                <li key={`${item.title}-${index}`} className="flex gap-4">
                  <span className="mt-0.5 font-sans text-sm font-semibold tracking-[0.12em] text-turquoise-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-sans text-sm font-semibold tracking-[0.1em] text-navy-text uppercase">
                      {item.title}
                    </p>
                    {item.description ? (
                      <p className="mt-1.5 max-w-sm font-sans text-sm leading-relaxed text-secondary-text">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>

            {showContactDetails ? (
              <ContactDetailsList siteSettings={siteSettings} />
            ) : null}

            {showSocial && socialLinks.length > 0 ? (
              <SocialLinksList links={socialLinks} />
            ) : null}
          </Reveal>

          <Reveal delayMs={100}>
            <ContactEnquiryForm
              page={page}
              equipmentItem={equipmentItem}
              turnstileSiteKey={turnstileSiteKey}
              initialServiceSlug={safeService}
            />
          </Reveal>
        </div>

        {page.privacyNotice ? (
          <div className="mx-auto mt-10 w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <RichTextBlocks
              value={page.privacyNotice}
              paragraphClassName="text-xs text-muted"
            />
          </div>
        ) : null}
      </section>

      {page.mapEmbedUrl?.trim() ? (
        <section className="border-t border-subtle-border bg-pale-blue/40 py-10">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 className="font-heading text-2xl text-navy-text">Find us</h2>
            <div className="mt-4 overflow-hidden rounded-[1.1rem] ring-1 ring-navy-950/10">
              <iframe
                title="Map"
                src={page.mapEmbedUrl.trim()}
                className="aspect-[16/9] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}

function ContactDetailsList({
  siteSettings,
}: {
  siteSettings: SiteSettingsContent | null;
}) {
  const links = resolveContactLinks(siteSettings);
  const areas = siteSettings?.serviceAreas ?? [];
  const hasAny = links.email || links.phoneDisplay || links.whatsappHref || areas.length > 0;
  if (!hasAny) return null;

  return (
    <div className="mt-10 border-t border-subtle-border/80 pt-8">
      <p className="font-sans text-[0.7rem] font-semibold tracking-[0.18em] text-secondary-text uppercase">
        Contact Mirori
      </p>
      <ul className="mt-4 space-y-3 font-sans text-sm text-navy-text">
        {links.email ? (
          <li>
            <span className="text-secondary-text">Email</span>
            <br />
            <a className="font-medium text-neon hover:underline" href={`mailto:${links.email}`}>
              {links.email}
            </a>
          </li>
        ) : null}
        {links.phoneDisplay && links.phoneTelHref ? (
          <li>
            <span className="text-secondary-text">Phone</span>
            <br />
            <TrackedTelLink
              className="font-medium text-neon hover:underline"
              href={links.phoneTelHref}
              location="contact_page"
            >
              {links.phoneDisplay}
            </TrackedTelLink>
          </li>
        ) : null}
        {links.whatsappHref ? (
          <li>
            <span className="text-secondary-text">WhatsApp</span>
            <br />
            <TrackedWhatsAppLink
              className="font-medium text-neon hover:underline"
              href={links.whatsappHref}
              location="contact_page"
            >
              Message Mirori
            </TrackedWhatsAppLink>
          </li>
        ) : null}
        {areas.length > 0 ? (
          <li>
            <span className="text-secondary-text">Coverage</span>
            <br />
            <span className="font-medium">{areas.join(" · ")}</span>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function SocialLinksList({ links }: { links: SocialLinkContent[] }) {
  const visible = links.filter((link) => link.url?.trim());
  if (visible.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="font-sans text-[0.7rem] font-semibold tracking-[0.18em] text-secondary-text uppercase">
        Social
      </p>
      <ul className="mt-3 flex flex-wrap gap-3">
        {visible.map((link) => (
          <li key={`${link.platform}-${link.url}`}>
            <a
              href={link.url}
              className={cn(
                "inline-flex rounded-full border border-subtle-border bg-white px-3 py-1.5",
                "font-sans text-xs font-semibold tracking-wide text-navy-text uppercase",
                "transition hover:border-turquoise/40 hover:text-neon",
              )}
              rel="noopener noreferrer"
              target="_blank"
            >
              {link.label?.trim() || link.platform}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
