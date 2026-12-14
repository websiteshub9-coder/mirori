import { notImplemented } from "@/lib/api/responses";

/**
 * Presigned R2 upload URL issuer for the custom Sanity Studio uploader.
 * Direct browser → R2 uploads; no large media proxying through Vercel.
 * Implemented in the dedicated media phase after Cloudflare credentials exist.
 */
export async function POST() {
  return notImplemented("POST /api/media/upload-url");
}
