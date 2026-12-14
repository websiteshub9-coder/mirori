import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/config/site";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  // Temporary client-preview deployments must remain shareable but should not
  // be indexed as the official Mirori website.
  if (isMiroriPreviewMode()) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
      host: siteUrl,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api/", "/api/draft-mode/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
