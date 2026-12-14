import type { NextConfig } from "next";

/**
 * Remote image hosts:
 * - Cloudflare R2 public media domain (planned: media.mirori.co.uk)
 * - Temporary local/dev hosts may be added once R2 is connected
 *
 * Do not enable Sanity CDN as the primary media delivery path.
 * Website media binaries live in Cloudflare R2.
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
    // Prefer Cloudflare image transforms / original R2 URLs over Vercel Image Optimization
    // for R2-hosted media to avoid double optimization. Local/static assets still use next/image.
    remotePatterns: [
      {
        protocol: "https",
        hostname: r2PublicHostname,
      },
    ],
  },
};

export default nextConfig;
