import { resolveMediaRef } from "@/sanity/lib/media";
import type { GalleryItemContent } from "@/types/content";

import { galleryDisplayMedia } from "./gallery-filters";

/**
 * Masonry rows are 1/120 of a column's width (see `.mirori-masonry` in globals.css), so a tile
 * with height/width ratio r spans exactly 120·r rows, plus the vertical gap.
 */
export const MASONRY_ROWS_PER_COLUMN_WIDTH = 120;
export const MASONRY_GAP_ROWS = 6;

type Shape = { aspectClass: string; heightRatio: number };

const SHAPES = {
  portrait34: { aspectClass: "aspect-[3/4]", heightRatio: 4 / 3 },
  portrait: { aspectClass: "aspect-[4/5]", heightRatio: 5 / 4 },
  tall: { aspectClass: "aspect-[2/3]", heightRatio: 3 / 2 },
  square: { aspectClass: "aspect-square", heightRatio: 1 },
  landscape: { aspectClass: "aspect-[4/3]", heightRatio: 3 / 4 },
  wide: { aspectClass: "aspect-[3/2]", heightRatio: 2 / 3 },
} satisfies Record<string, Shape>;

const EDITOR_SHAPES: Record<string, Shape> = {
  portrait: SHAPES.portrait,
  tall: SHAPES.tall,
  square: SHAPES.square,
  landscape: SHAPES.landscape,
};

/** Automatic crops vary by position so a run of same-ratio photos still reads as editorial. */
const PORTRAIT_RHYTHM = [
  SHAPES.portrait34,
  SHAPES.portrait,
  SHAPES.tall,
  SHAPES.portrait,
  SHAPES.portrait34,
  SHAPES.square,
];
const LANDSCAPE_RHYTHM = [SHAPES.landscape, SHAPES.wide];

/** Expects a normalized item (stega-cleaned `cardShape`). */
function galleryCardShape(item: GalleryItemContent, index: number): Shape {
  const explicit = item.cardShape ? EDITOR_SHAPES[item.cardShape] : undefined;
  if (explicit) return explicit;
  const resolved = resolveMediaRef(galleryDisplayMedia(item));
  const width = resolved?.width ?? 3;
  const height = resolved?.height ?? 4;
  if (height > width * 1.15) return PORTRAIT_RHYTHM[index % PORTRAIT_RHYTHM.length]!;
  if (width > height * 1.15) return LANDSCAPE_RHYTHM[index % LANDSCAPE_RHYTHM.length]!;
  return SHAPES.square;
}

export function galleryCardAspectClass(item: GalleryItemContent, index: number): string {
  return galleryCardShape(item, index).aspectClass;
}

export function galleryCardLayout(item: GalleryItemContent, index: number) {
  const shape = galleryCardShape(item, index);
  return {
    aspectClass: shape.aspectClass,
    rowSpan: Math.round(shape.heightRatio * MASONRY_ROWS_PER_COLUMN_WIDTH) + MASONRY_GAP_ROWS,
  };
}
