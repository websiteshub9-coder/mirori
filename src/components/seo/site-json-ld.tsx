import { JsonLd } from "@/components/seo/json-ld";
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
      <JsonLd data={organization} />
      <JsonLd data={website} />
    </>
  );
}
