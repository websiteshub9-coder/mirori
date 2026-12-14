import { draftMode } from "next/headers";

import { getReviewsPage, getTestimonials } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devReviewsPageFixture,
  devTestimonialsFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type { SimpleListingPageContent, TestimonialContent } from "@/types/content";

export type ReviewsPageData = {
  page: SimpleListingPageContent;
  testimonials: TestimonialContent[];
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

const emptyPageFallback: SimpleListingPageContent = {
  heading: "Reviews",
  introduction: "Approved client testimonials will appear here once published in Sanity.",
};

export async function loadReviewsPageData(): Promise<ReviewsPageData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, testimonials] = await Promise.all([
    getReviewsPage({ preview }),
    getTestimonials({ preview }),
  ]);

  const sanityPresent = Boolean(page || (testimonials && testimonials.length > 0));

  const approved = (testimonials ?? []).filter(
    (item) => !item.approvalStatus || item.approvalStatus === "approved",
  );

  return {
    page: page ?? (usingFixtures ? devReviewsPageFixture : emptyPageFallback),
    testimonials: approved.length
      ? approved
      : usingFixtures
        ? devTestimonialsFixture
        : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}