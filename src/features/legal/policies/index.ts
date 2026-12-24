import { portableTextToParagraphs } from "@/lib/content/portable-text";
import type { LegalPageContent } from "@/types/content";

import { COOKIE_POLICY, COOKIE_POLICY_TEXT } from "./cookie-policy";
import { policyText, type PolicyLine } from "./policy-text";
import { PRIVACY_POLICY, PRIVACY_POLICY_TEXT } from "./privacy-policy";

type Details = typeof PRIVACY_POLICY;

function build(slug: string, pageType: string, details: Details, lines: PolicyLine[]): LegalPageContent {
  const { metaDescription, ...page } = details;
  return {
    _id: `built-in-${slug}`,
    slug,
    pageType,
    ...page,
    body: policyText(lines),
    seo: { metaTitle: details.title, metaDescription },
  };
}

const BUILT_IN: Record<string, LegalPageContent> = {
  "privacy-policy": build("privacy-policy", "privacy", PRIVACY_POLICY, PRIVACY_POLICY_TEXT),
  "cookie-policy": build("cookie-policy", "cookies", COOKIE_POLICY, COOKIE_POLICY_TEXT),
};

/** The complete policy that ships with the website, or null for any other address. */
export function getBuiltInPolicy(slug: string | null | undefined): LegalPageContent | null {
  return slug && Object.hasOwn(BUILT_IN, slug) ? BUILT_IN[slug]! : null;
}

/** True for an empty policy or the notes the project was first set up with. */
export function isPlaceholderPolicy(page: Pick<LegalPageContent, "body" | "bodyPlain">): boolean {
  const text = [...portableTextToParagraphs(page.body), page.bodyPlain ?? ""].join(" ").trim();
  return !text || /awaiting legal review|counsel-approved|when live, this page will/i.test(text);
}

/** Text published in Sanity always wins. The built-in policy only fills the gap before that. */
export function withBuiltInPolicy(slug: string, page: LegalPageContent | null): LegalPageContent | null {
  const builtIn = getBuiltInPolicy(slug);
  if (!builtIn) return page;
  return !page || isPlaceholderPolicy(page) ? builtIn : page;
}
