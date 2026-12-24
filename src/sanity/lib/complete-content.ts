import { stegaClean } from "next-sanity";

const isBlank = (value: unknown) => typeof value !== "string" || !stegaClean(value).trim();

/**
 * True for a button or link without its text or address, and for a point or step without a title.
 * Studio lets these through with a note, so an unfinished detail never blocks a page.
 */
function isUnfinished(item: Record<string, unknown>): boolean {
  // Orbit labels have a link of their own, or their service's.
  if ("href" in item && "label" in item && !("orbit" in item)) return isBlank(item.href) || isBlank(item.label);
  if ("platform" in item && "url" in item) return isBlank(item.url);
  return "iconKey" in item && "title" in item && isBlank(item.title);
}

/** Leaves unfinished buttons, links and points out, so that no page has to guard against them. */
export function completeContent<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(completeContent).filter((item, index) => item !== null || value[index] === null) as T;
  }
  if (!value || typeof value !== "object") return value;
  const item = value as Record<string, unknown>;
  if (isUnfinished(item)) return null as T;
  return Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, completeContent(entry)])) as T;
}
