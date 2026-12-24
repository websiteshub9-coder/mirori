import type { Metadata } from "next";

import { HomepageSectionRenderer } from "@/features/homepage/section-renderer";
import { loadHomepagePageData } from "@/features/homepage/load-homepage";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { proposedRoutes } from "@/config/routes";
import { isSanityConfigured } from "@/sanity/env";

/**
 * Sanity loaders use draftMode() + uncached fetch in dev. Layout `instant=false`
 * does not opt out child pages — set it here until Cache Components migration.
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/instant
 */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadHomepagePageData();
  const seo = data.homepage?.seo;
  return buildMetadataFromSeo({
    seo,
    fallbackTitle: "Mirori",
    fallbackDescription:
      "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
    path: proposedRoutes.home,
  });
}

export default async function HomePage() {
  const data = await loadHomepagePageData();

  if (data.sections.length === 0) {
    return (
      <main className="mx-auto w-full max-w-[var(--width-content)] px-6 py-20">
        <h1 className="font-heading text-4xl text-navy-900">Mirori</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Homepage content is not available yet.
          {!isSanityConfigured()
            ? " Connect Sanity credentials, enable MIRORI_PREVIEW_MODE=true for a Vercel client preview, or use MIRORI_USE_DEV_FIXTURES=true in local development."
            : " Publish the Homepage singleton in Sanity Studio."}
        </p>
      </main>
    );
  }

  return (
    <main>
      <HomepageSectionRenderer sections={data.sections} />
    </main>
  );
}
