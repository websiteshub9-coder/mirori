import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/config/site";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";

/** Robots rules are a request to well-behaved crawlers, not access control. */
const PUBLIC_ACCESS = {
  // The longer rule wins, so the public content API stays open inside /api/.
  allow: ["/", "/api/public/"],
  disallow: ["/studio", "/api/"],
};

const SEARCH_AND_AI_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ClaudeBot",
  "PerplexityBot",
] as const;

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
      { userAgent: "*", ...PUBLIC_ACCESS },
      // Named so the client can later change one of them without affecting the others.
      { userAgent: [...SEARCH_AND_AI_CRAWLERS], ...PUBLIC_ACCESS },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
