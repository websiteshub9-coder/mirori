import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo/organization-json-ld";
import type { SiteSettingsContent } from "@/types/content";

type Props = {
  siteSettings?: SiteSettingsContent | null;
};

export function SiteJsonLd({ siteSettings }: Props) {
  const organization = buildOrganizationJsonLd(siteSettings);
  const website = buildWebsiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}
