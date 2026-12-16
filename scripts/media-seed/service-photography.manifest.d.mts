export type ServicePhotographyEntry = {
  key: string;
  /** 1728×2304 master uploaded to Sanity. */
  file: string;
  /** Filename of the earlier 768×1024 upload (original), kept for migration. */
  legacyFile: string;
  /** Earlier uploads replaced by `file` (e.g. the upscaled 1536×2048 version). */
  supersededFiles: string[];
  serviceId: string;
  serviceSlug: string;
  galleryId: string;
  slug: string;
  title: string;
  categoryId: string;
  alt: string;
  caption: string;
  description: string;
  eventType: string;
  sortOrder: number;
  hotspot: { x: number; y: number; width: number; height: number };
};

export const PHOTOGRAPHY_DIR: string;
export const ORIGINALS_DIR: string;
export const CATEGORY_IDS: { photoBooths: string; weddings: string };
export const LICENCE_NOTE: string;
export const servicePhotography: ServicePhotographyEntry[];
