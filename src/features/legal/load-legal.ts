import { draftMode } from "next/headers";

import { hasDedicatedLegalPage } from "@/features/legal/legal-paths";
import { getLegalPageBySlug, getLegalPages } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  getDevLegalBySlug,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type { LegalPageContent } from "@/types/content";

export type LegalPageData = {
  page: LegalPageContent;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function loadLegalPageData(slug: string): Promise<LegalPageData | null> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  let page = await getLegalPageBySlug(slug, { preview });

  if (!page && usingFixtures) {
    page = getDevLegalBySlug(slug);
  }

  if (!page) return null;

  return {
    page,
    usingFixtures: usingFixtures && !isSanityConfigured(),
  };
}

/** Published policies that use the shared /legal/ page. */
export async function listLegalSlugs(): Promise<string[]> {
  const pages = (await getLegalPages({ preview: false }).catch(() => null)) ?? [];
  return pages.map((page) => page.slug).filter((slug) => slug && !hasDedicatedLegalPage(slug));
}
