import { draftMode } from "next/headers";

import { hasDedicatedLegalPage } from "@/features/legal/legal-paths";
import { withBuiltInPolicy } from "@/features/legal/policies";
import { getLegalPageBySlug, getLegalPages, getSiteSettings } from "@/sanity/lib/content";
import type { LegalPageContent, SiteSettingsContent } from "@/types/content";

export type LegalPageData = {
  page: LegalPageContent;
  siteSettings: SiteSettingsContent | null;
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
  const [stored, siteSettings] = await Promise.all([
    getLegalPageBySlug(slug, { preview }),
    getSiteSettings({ preview }).catch(() => null),
  ]);
  const page = withBuiltInPolicy(slug, stored);
  return page ? { page, siteSettings } : null;
}

/** Published policies that use the shared /legal/ page. */
export async function listLegalSlugs(): Promise<string[]> {
  const pages = (await getLegalPages({ preview: false }).catch(() => null)) ?? [];
  return pages.map((page) => page.slug).filter((slug) => slug && !hasDedicatedLegalPage(slug));
}
