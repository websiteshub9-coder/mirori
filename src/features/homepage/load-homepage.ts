import { draftMode } from "next/headers";

import {
  getFooter,
  getHomepage,
  getNavigation,
  getSiteSettings,
} from "@/sanity/lib/content";
import {
  devFooterFixture,
  devHomepageFixture,
  devNavigationFixture,
  devSiteSettingsFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import {
  canonicalizeHomepageSectionOrder,
  selectRenderableSections,
} from "@/sanity/sections/registry";
import { resolveHomepageSections } from "@/features/homepage/resolve-section-data";
import type {
  FooterContent,
  HomepageContent,
  NavigationContent,
  SiteSettingsContent,
} from "@/types/content";

export type HomepagePageData = {
  homepage: HomepageContent | null;
  sections: Awaited<ReturnType<typeof resolveHomepageSections>>;
  navigation: NavigationContent | null;
  footer: FooterContent | null;
  siteSettings: SiteSettingsContent | null;
  usingFixtures: boolean;
  sanityConfigured: boolean;
};

export async function loadHomepagePageData(): Promise<HomepagePageData> {
  let preview = false;
  try {
    preview = (await draftMode()).isEnabled;
  } catch {
    preview = false;
  }

  const usingFixtures = shouldUseDevFixtures();
  const [homepage, navigation, footer, siteSettings] = await Promise.all([
    getHomepage({ preview }),
    getNavigation({ preview }),
    getFooter({ preview }),
    getSiteSettings({ preview }),
  ]);

  const sanityConfigured = Boolean(homepage || navigation || footer || siteSettings);

  const effectiveHomepage =
    homepage ?? (usingFixtures ? devHomepageFixture : null);
  const effectiveNavigation =
    navigation ?? (usingFixtures ? devNavigationFixture : null);
  const effectiveFooter = footer ?? (usingFixtures ? devFooterFixture : null);
  const effectiveSettings =
    siteSettings ?? (usingFixtures ? devSiteSettingsFixture : null);

  const renderable = canonicalizeHomepageSectionOrder(
    selectRenderableSections(effectiveHomepage?.sections),
  );
  const sections = await resolveHomepageSections(renderable, {
    preview,
    useFixtures: usingFixtures && !homepage,
  });

  return {
    homepage: effectiveHomepage,
    sections,
    navigation: effectiveNavigation,
    footer: effectiveFooter,
    siteSettings: effectiveSettings,
    usingFixtures: usingFixtures && !sanityConfigured,
    sanityConfigured,
  };
}
