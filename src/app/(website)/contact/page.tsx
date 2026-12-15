import type { Metadata } from "next";
import { Suspense } from "react";

import { ContactPageTemplate } from "@/features/contact/templates/contact-page-template";
import {
  loadContactEquipmentRef,
  loadContactPageData,
} from "@/features/contact/load-contact";
import { isCanonicalServiceSlug } from "@/features/services/lib/service-slugs";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

type PageProps = {
  searchParams: Promise<{ service?: string; item?: string }>;
};

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadContactPageData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.contact;
  const ogImage = page.seo?.ogImage?.publicUrl || resolveMediaRef(page.heroMedia)?.url || null;

  const titleParts = [page.headingLead?.trim(), page.headingAccent?.trim()]
    .filter(Boolean)
    .join(" ");

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: titleParts || page.title?.trim() || "Contact",
    fallbackDescription:
      page.introduction?.trim() ||
      "Enquire about Mirori photo booth hire, photography and event equipment.",
    path,
    fallbackOgImageUrl: ogImage,
  });
}

async function ContactPageContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const serviceParam = params.service?.trim() ?? null;
  const itemParam = params.item?.trim() ?? null;

  const safeService =
    serviceParam && isCanonicalServiceSlug(serviceParam) ? serviceParam : null;
  const equipmentItem =
    itemParam && itemParam.length <= 120 ? await loadContactEquipmentRef(itemParam) : null;

  const data = await loadContactPageData();

  return (
    <ContactPageTemplate
      page={data.page}
      siteSettings={data.siteSettings}
      services={data.services}
      usingFixtures={data.usingFixtures}
      initialServiceSlug={safeService}
      equipmentItem={equipmentItem}
      turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null}
    />
  );
}

export default function ContactPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="bg-pale-blue px-6 py-20 text-center text-muted">
          Loading contact page…
        </main>
      }
    >
      <ContactPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
