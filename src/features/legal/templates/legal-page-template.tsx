import Link from "next/link";

import { CookiePreferencesButton } from "@/components/consent/cookie-preferences-button";
import { PortableTextBody } from "@/components/content/portable-text-body";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { Reveal } from "@/components/motion/reveal";
import { proposedRoutes } from "@/config/routes";
import { PolicyContents } from "@/features/legal/components/policy-contents";
import { CookieList, PolicyPanel } from "@/features/legal/components/policy-panels";
import { splitPolicySections } from "@/features/legal/lib/policy-sections";
import { resolvePolicyDetails } from "@/features/legal/policies/policy-details";
import type { LegalPageContent, SiteSettingsContent } from "@/types/content";

type Props = {
  page: LegalPageContent;
  siteSettings?: SiteSettingsContent | null;
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const heroLink =
  "inline-flex min-h-10 items-center rounded-full border border-white/25 bg-white/10 px-4 font-sans text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-champagne hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne";

/** Privacy, cookie and any further policy. All of the text comes from the page's content. */
export function LegalPageTemplate({ page, siteSettings = null }: Props) {
  const { opening, sections } = splitPolicySections(page.body);
  const details = resolvePolicyDetails(siteSettings);
  const types = {
    policyPanel: ({ value }: { value: { kind?: string } }) => (
      <PolicyPanel kind={value.kind} details={details} />
    ),
    cookieTable: ({ value }: { value: { rows?: Parameters<typeof CookieList>[0]["rows"] } }) => (
      <CookieList rows={value.rows} />
    ),
  };
  const sister =
    page.slug === "cookie-policy"
      ? { href: proposedRoutes.privacy, label: "Privacy Policy" }
      : { href: proposedRoutes.cookies, label: "Cookie Policy" };

  return (
    <main className="min-h-screen bg-cream">
      <header className="relative isolate overflow-hidden bg-navy-950 text-white">
        <div aria-hidden className="mirori-policy-hero absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 pb-14 sm:pb-16 lg:px-10 lg:pb-20">
          <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-white/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href={proposedRoutes.home}
                  className="inline-flex min-h-6 items-center hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-champagne">
                {page.title}
              </li>
            </ol>
          </nav>

          <p className="mt-12 flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-champagne uppercase sm:mt-16">
            <span aria-hidden className="h-px w-10 bg-gradient-to-r from-champagne to-turquoise" />
            {page.eyebrow?.trim() || "Our policies"}
          </p>
          <h1 className="mt-5 max-w-3xl font-heading text-4xl leading-[1.1] font-medium text-balance sm:text-5xl lg:text-6xl">
            {page.title}
          </h1>
          {page.introduction?.trim() ? (
            <p className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-white/85">
              {page.introduction.trim()}
            </p>
          ) : null}

          <div className="mt-9 flex flex-wrap items-center gap-3">
            {page.lastUpdated ? (
              <p className="mr-3 font-sans text-sm text-white/80">
                Last updated:{" "}
                <time dateTime={page.lastUpdated} className="font-semibold text-white">
                  {dateFormat.format(new Date(page.lastUpdated))}
                </time>
              </p>
            ) : null}
            <Link href={sister.href} className={heroLink}>
              {sister.label}
            </Link>
            <CookiePreferencesButton className={heroLink} />
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16 lg:px-10 lg:py-20 xl:gap-24">
        {sections.length > 1 ? (
          <div className="lg:sticky lg:top-8 lg:self-start">
            <PolicyContents items={sections.map(({ id, title }) => ({ id, title }))} />
          </div>
        ) : (
          <div className="hidden lg:block" />
        )}

        <article className="min-w-0 max-w-[44rem]">
          {opening.length > 0 ? (
            <PortableTextBody value={opening} headings="article" types={types} />
          ) : null}
          {/* Older policies written as plain text. */}
          {!page.body && page.bodyPlain ? <RichTextBlocks value={page.bodyPlain} /> : null}

          {sections.map(({ id, title, blocks }, index) => (
            <section
              key={id}
              id={id}
              tabIndex={-1}
              aria-labelledby={`${id}-title`}
              className="scroll-mt-6 border-t border-cream-line pt-10 outline-none not-first:mt-12 sm:pt-12"
            >
              <Reveal threshold={0.02}>
                <p aria-hidden className="font-sans text-xs font-semibold tracking-[0.2em] text-champagne-deep tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2
                  id={`${id}-title`}
                  className="mt-2 font-heading text-2xl leading-snug font-medium text-navy-text sm:text-3xl"
                >
                  {title}
                </h2>
                <PortableTextBody value={blocks} headings="article" types={types} className="mt-5" />
              </Reveal>
            </section>
          ))}

          <p className="mt-14 border-t border-cream-line pt-6">
            <a
              href="#top"
              className="inline-flex min-h-10 items-center gap-2 font-sans text-sm font-semibold text-navy-text hover:text-champagne-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
            >
              <span aria-hidden>↑</span> Back to the top
            </a>
          </p>
        </article>
      </div>
    </main>
  );
}
