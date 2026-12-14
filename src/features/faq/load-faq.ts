import { draftMode } from "next/headers";

import { getFaqPage, getFaqs } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devFaqPageFixture,
  devFaqsFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type { FaqContent, SimpleListingPageContent } from "@/types/content";

export type FaqPageData = {
  page: SimpleListingPageContent;
  faqs: FaqContent[];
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
  heading: "FAQ",
  introduction: "Frequently asked questions will appear here once published in Sanity.",
};

export async function loadFaqPageData(): Promise<FaqPageData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, faqs] = await Promise.all([getFaqPage({ preview }), getFaqs({ preview })]);

  const sanityPresent = Boolean(page || (faqs && faqs.length > 0));

  return {
    page: page ?? (usingFixtures ? devFaqPageFixture : emptyPageFallback),
    faqs: faqs?.length ? faqs : usingFixtures ? devFaqsFixture : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}