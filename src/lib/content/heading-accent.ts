import { stegaClean } from "next-sanity";

export type AccentParts = { before: string; accent: string; after: string };

/** Splits a heading around an accent phrase; null when the accent is absent or not found. */
export function splitHeadingAccent(
  heading: string,
  accent: string | null | undefined,
): AccentParts | null {
  const phrase = stegaClean(accent)?.trim();
  if (!phrase) return null;
  const plain = stegaClean(heading);
  const index = plain.indexOf(phrase);
  if (index === -1) return null;
  return {
    before: plain.slice(0, index),
    accent: phrase,
    after: plain.slice(index + phrase.length),
  };
}
