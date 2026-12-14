import { draftMode } from "next/headers";

import { getAboutPage } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devAboutPageFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type { AboutPageContent } from "@/types/content";

export type AboutPageData = {
  page: AboutPageContent;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

const emptyAboutFallback: AboutPageContent = {
  heading: "About Mirori",
  intro: "About content will appear here once published in Sanity.",
};

export async function loadAboutPageData(): Promise<AboutPageData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();
  const page = await getAboutPage({ preview });
  const sanityPresent = Boolean(page);

  return {
    page: page ?? (usingFixtures ? devAboutPageFixture : emptyAboutFallback),
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}