import type { Metadata } from "next";

import { HomepageSectionRenderer } from "@/features/homepage/section-renderer";
import { loadHomepagePageData } from "@/features/homepage/load-homepage";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { proposedRoutes } from "@/config/routes";
import { isSanityConfigured } from "@/sanity/env";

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
        <h1 className="font-serif text-4xl text-navy-900">Mirori</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Homepage content is not available yet.
          {!isSanityConfigured()
            ? " Connect Sanity credentials, or enable MIRORI_USE_DEV_FIXTURES=true in development to preview the CMS-driven layout."
            : " Publish the Homepage singleton in Sanity Studio."}
        </p>
      </main>
    );
  }

  return (
    <main>
      {data.usingFixtures ? (
        <div className="bg-turquoise/15 px-4 py-2 text-center text-xs tracking-wide text-navy-text uppercase">
          Development fixtures active — not production Sanity content
        </div>
      ) : null}
      <HomepageSectionRenderer sections={data.sections} />
    </main>
  );
}
