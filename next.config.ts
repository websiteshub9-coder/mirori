import type { NextConfig } from "next";

/**
 * Remote image hosts:
 * - Cloudflare R2 public media domain (planned: media.mirori.co.uk)
 * - Sanity CDN for Studio-uploaded assets until the R2 uploader ships
 *
 * Primary long-term media delivery remains Cloudflare R2.
 * Sanity CDN is allowed so CMS-uploaded images render correctly now.
 */
const r2PublicHostname =
  process.env.NEXT_PUBLIC_R2_PUBLIC_HOSTNAME ?? "media.mirori.co.uk";

/** Sent with every response. The Studio dashboard at sanity.io may frame the Studio and previews. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self' https://www.sanity.io https://*.sanity.io",
  },
];

/** Pages of the previous WordPress site. See docs/seo/wordpress-redirect-mapping.md. */
const WORDPRESS_REDIRECTS = [
  ["/about-us", "/about"],
  ["/contact-us", "/contact"],
  ["/our-booths", "/#experiences"],
] as const;

/** These two policies have their own address, so they never appear twice. */
const POLICY_REDIRECTS = [
  ["/legal/privacy-policy", "/privacy-policy"],
  ["/legal/cookie-policy", "/cookie-policy"],
] as const;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Next.js removes a trailing slash before it looks at these, so an old address with one takes
  // two steps. Search engines follow that. `skipTrailingSlashRedirect` would avoid it, but then
  // <Link> stops cleaning the site's own addresses.
  redirects: async () =>
    [...WORDPRESS_REDIRECTS, ...POLICY_REDIRECTS].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })),
  // Ahead of public/llms.txt, so crawlers get the version built from published content.
  rewrites: async () => ({
    beforeFiles: [{ source: "/llms.txt", destination: "/api/public/llms" }],
    afterFiles: [],
    fallback: [],
  }),
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Modern formats first (browser negotiates via Accept). Width ladder matches the
    // responsive breakpoints in use; 2048/3840 are dropped — sources are never that wide.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [480, 640, 768, 1024, 1280, 1440, 1920],
    // 75 is the default; 90 is used for hero-style photography where softness is visible.
    qualities: [75, 90],
    // Prefer Cloudflare image transforms / original R2 URLs over Vercel Image Optimization
    // for R2-hosted media to avoid double optimization. Local/static assets still use next/image.
    remotePatterns: [
      {
        protocol: "https",
        hostname: r2PublicHostname,
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
