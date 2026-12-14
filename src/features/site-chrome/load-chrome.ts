import { draftMode } from "next/headers";

import { getFooter, getNavigation, getSiteSettings } from "@/sanity/lib/content";
import {
  devFooterFixture,
  devNavigationFixture,
  devSiteSettingsFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type {
  FooterContent,
  NavigationContent,
  SiteSettingsContent,
} from "@/types/content";

export type SiteChromeData = {
  navigation: NavigationContent | null;
  footer: FooterContent | null;
  siteSettings: SiteSettingsContent | null;
  usingFixtures: boolean;
};

export async function loadSiteChrome(): Promise<SiteChromeData> {
  let preview = false;
  try {
    preview = (await draftMode()).isEnabled;
  } catch {
    preview = false;
  }

  const usingFixtures = shouldUseDevFixtures();
  const [navigation, footer, siteSettings] = await Promise.all([
    getNavigation({ preview }),
    getFooter({ preview }),
    getSiteSettings({ preview }),
  ]);

  if (navigation || footer || siteSettings) {
    return {
      navigation,
      footer,
      siteSettings,
      usingFixtures: false,
    };
  }

  if (usingFixtures) {
    return {
      navigation: devNavigationFixture,
      footer: devFooterFixture,
      siteSettings: devSiteSettingsFixture,
      usingFixtures: true,
    };
  }

  // Without fixtures or Sanity content, return empty chrome rather than inventing
  // production navigation. Preview mode is handled above via shouldUseDevFixtures().
  return {
    navigation: null,
    footer: null,
    siteSettings: null,
    usingFixtures: false,
  };
}
