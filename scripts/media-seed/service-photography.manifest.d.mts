export type ServicePhotographyEntry = {
  key: string;
  file: string;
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
export const CATEGORY_IDS: { photoBooths: string; weddings: string };
export const LICENCE_NOTE: string;
export const servicePhotography: ServicePhotographyEntry[];
