/**
 * Cloudflare R2 media metadata model.
 * Sanity stores references + metadata; R2 stores binary objects.
 */
export type MediaType = "image" | "video";

export type MediaLicenceType =
  | "owned"
  | "client-supplied"
  | "stock-licensed"
  | "unknown"
  | "other";

export type MediaApprovalStatus = "pending" | "approved" | "rejected";

export type R2MediaAsset = {
  objectKey: string;
  publicUrl: string;
  mediaType: MediaType;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  altText?: string;
  caption?: string;
  category?: string;
  uploadedAt: string;
  sourceUrl?: string;
  licenceType?: MediaLicenceType;
  attribution?: string;
  clientApprovalStatus?: MediaApprovalStatus;
};

export const R2_KEY_PREFIXES = [
  "brand/",
  "hero/",
  "services/360/",
  "services/ai-booth/",
  "services/weddings/",
  "services/equipment/",
  "equipment/",
  "gallery/",
  "team/",
  "videos/",
  "social/",
] as const;

export type R2KeyPrefix = (typeof R2_KEY_PREFIXES)[number];
