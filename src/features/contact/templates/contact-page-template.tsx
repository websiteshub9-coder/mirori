import { PageHero } from "@/components/content/page-hero";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { TrackedTelLink } from "@/components/contact/tracked-tel-link";
import { TrackedWhatsAppLink } from "@/components/contact/tracked-whatsapp-link";
import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import type { ContactEquipmentRef } from "@/features/contact/load-contact";
import { proposedRoutes } from "@/config/routes";
import { isCanonicalServiceSlug } from "@/features/services/lib/service-slugs";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import type {
  ContactPageContent,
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

export function ContactPageTemplate({
  page,
  siteSettings,
  services,
  usingFixtures = false,
  initialServiceSlug = null,
  equipmentItem = null,
  turnstileSiteKey = null,
}: Props) {
  const heading = page.title?.trim() || "Contact";
  const safeService =
    initialServiceSlug && isCanonicalServiceSlug(initialServiceSlug)
      ? initialServiceSlug
      : null;
  const showContactDetails = page.useSiteContactDetails !== false;
  const showSocial = page.showSocialLinks !== false;
  const socialLinks = siteSettings?.socialLinks ?? [];

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — configure Resend env vars to deliver live enquiries
        </div>
      ) : null}

      <PageHero
        eyebrow={page.eyebrow}
        heading={heading}
        introduction={page.introduction}
        heroMedia={page.heroMedia}
        breadcrumbs={[
          { label: "Home", href: proposedRoutes.home },
          { label: heading },
        ]}
      />

      <section className="bg-ivory-100 py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-12 px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:px-10">
          <div>
            <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">
              {page.formHeading?.trim() || "Enquiry details"}
            </h2>
            {showContactDetails ? (
              <ContactDetailsList siteSettings={siteSettings} />
            ) : (
              <p className="mt-4 text-sm text-muted">
                Contact details will appear here once published in site settings.
              </p>
            )}
            {showSocial && socialLinks.length > 0 ? (
              <SocialLinksList links={socialLinks} />
            ) : null}
          </div>

          <EnquiryForm
            services={services}
            initialServiceSlug={safeService}
            equipmentItem={equipmentItem}
            intro={page.enquiryFormIntro}
            turnstileSiteKey={turnstileSiteKey}
          />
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
        <section className="border-t border-ivory-200 bg-ivory-50 py-10">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 className="font-serif text-2xl text-navy-900">Find us</h2>
            <div className="mt-4 overflow-hidden rounded-[1rem] ring-1 ring-navy-950/10">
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
  if (!hasAny) {
    return (
      <p className="mt-4 text-sm text-muted">
        Email, phone and service area details are managed in site settings.
      </p>
    );
  }

  return (
    <ul className="mt-6 space-y-3 text-sm text-navy-900">
      {links.email ? (
        <li>
          <span className="font-medium">Email:</span>{" "}
          <a className="text-gold-700 hover:text-gold-600" href={`mailto:${links.email}`}>
            {links.email}
          </a>
        </li>
      ) : null}
      {links.phoneDisplay && links.phoneTelHref ? (
        <li>
          <span className="font-medium">Phone:</span>{" "}
          <TrackedTelLink
            className="text-gold-700 hover:text-gold-600"
            href={links.phoneTelHref}
            location="contact_page"
          >
            {links.phoneDisplay}
          </TrackedTelLink>
        </li>
      ) : null}
      {links.whatsappHref ? (
        <li>
          <span className="font-medium">WhatsApp:</span>{" "}
          <TrackedWhatsAppLink
            className="text-gold-700 hover:text-gold-600"
            href={links.whatsappHref}
            location="contact_page"
          >
            Message Mirori
          </TrackedWhatsAppLink>
        </li>
      ) : null}
      {areas.length > 0 ? (
        <li>
          <span className="font-medium">Service areas:</span> {areas.join(", ")}
        </li>
      ) : null}
    </ul>
  );
}

function SocialLinksList({ links }: { links: SocialLinkContent[] }) {
  const visible = links.filter((link) => link.url?.trim());
  if (visible.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-xs font-semibold tracking-wide text-navy-800 uppercase">Social</h3>
      <ul className="mt-3 flex flex-wrap gap-3">
        {visible.map((link) => (
          <li key={`${link.platform}-${link.url}`}>
            <a
              href={link.url}
              className="text-sm font-medium text-gold-700 hover:text-gold-600"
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