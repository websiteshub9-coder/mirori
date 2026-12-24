import type { StringRule, UrlRule } from "sanity";

import { isValidAbsoluteUrl, isValidHref } from "./validation";

const isBlank = (value: unknown) => typeof value !== "string" || !value.trim();

/** A page on this website or a full web address. Empty is fine; a link that cannot work is not. */
export function pageOrWebAddress(rule: StringRule) {
  return rule
    .custom(
      (value) =>
        isBlank(value) ||
        isValidHref(value) ||
        "This link cannot work. Start with a slash for a page on this website, e.g. /contact/, or https:// for another website.",
    )
    .error();
}

/** A full web address only, for links that always lead to another website. */
export function webAddress(rule: UrlRule) {
  return rule
    .custom(
      (value) =>
        isBlank(value) ||
        isValidAbsoluteUrl(value) ||
        "This link cannot work. Paste the full address, starting with https://",
    )
    .error();
}
