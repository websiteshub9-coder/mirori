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

const nextConfig: NextConfig = {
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
