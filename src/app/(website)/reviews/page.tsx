import type { Metadata } from "next";

import { ReviewsPageTemplate } from "@/features/reviews/templates/reviews-page-template";
import { loadReviewsPageData } from "@/features/reviews/load-reviews";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadReviewsPageData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.reviews;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || page.title?.trim() || "Reviews",
    fallbackDescription:
      page.introduction?.trim() ||
      "Client testimonials for Mirori photo booth hire, photography and event experiences.",
    path,
  });
}

export default async function ReviewsPage() {
  const data = await loadReviewsPageData();
  return (
    <ReviewsPageTemplate
      page={data.page}
      testimonials={data.testimonials}
      usingFixtures={data.usingFixtures}
    />
  );
}