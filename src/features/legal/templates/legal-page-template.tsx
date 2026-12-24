import Link from "next/link";

import { PortableTextBody } from "@/components/content/portable-text-body";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { proposedRoutes } from "@/config/routes";
import type { LegalPageContent } from "@/types/content";

type Props = {
  page: LegalPageContent;
  usingFixtures?: boolean;
};

function needsLegalReviewBanner(page: LegalPageContent): boolean {
  const bodyText = [
    ...portableTextToParagraphs(page.body),
    page.bodyPlain?.trim() ?? "",
  ].join(" ");
  return /awaiting legal review|draft\s*—/i.test(bodyText);
}

export function LegalPageTemplate({ page, usingFixtures = false }: Props) {
  const showReviewBanner = needsLegalReviewBanner(page) || usingFixtures;

  return (
    <main>
      {showReviewBanner ? (
        <div className="border-b border-turquoise/30 bg-turquoise/10 px-4 py-3 text-center text-sm text-navy-900">
          This legal page is awaiting Mirori legal review and must not be treated as final
          advice.
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-12 lg:px-10 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={proposedRoutes.home} className="hover:text-neon">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-navy-900">{page.title}</li>
          </ol>
        </nav>

        <h1 className="mt-6 font-heading text-4xl text-navy-900 sm:text-5xl">{page.title}</h1>
        {page.lastUpdated ? (
          <p className="mt-3 text-sm text-muted">
            Last updated:{" "}
            <time dateTime={page.lastUpdated}>
              {new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }).format(new Date(page.lastUpdated))}
            </time>
          </p>
        ) : null}

        {page.introduction?.trim() ? (
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-navy-900/90">
            {page.introduction.trim()}
          </p>
        ) : null}

        {/* Headings, lists and links from Sanity. Older plain-text policies still work. */}
        {Array.isArray(page.body) && page.body.length > 0 ? (
          <PortableTextBody value={page.body} headings="article" className="mt-10 max-w-3xl" />
        ) : (
          <RichTextBlocks
            value={page.body ?? page.bodyPlain}
            className="mt-10 max-w-3xl"
            paragraphClassName="text-base leading-relaxed text-navy-900/90"
          />
        )}
      </div>
    </main>
  );
}