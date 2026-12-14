import Link from "next/link";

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
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — not counsel-approved legal text
        </div>
      ) : null}

      {showReviewBanner ? (
        <div className="border-b border-gold-500/30 bg-gold-500/10 px-4 py-3 text-center text-sm text-navy-900">
          This legal page is awaiting Mirori legal review and must not be treated as final
          advice.
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-12 lg:px-10 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={proposedRoutes.home} className="hover:text-gold-600">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-navy-900">{page.title}</li>
          </ol>
        </nav>

        <h1 className="mt-6 font-serif text-4xl text-navy-900 sm:text-5xl">{page.title}</h1>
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

        <RichTextBlocks
          value={page.body ?? page.bodyPlain}
          className="mt-10 max-w-3xl"
          paragraphClassName="text-base leading-relaxed text-navy-900/90"
        />
      </div>
    </main>
  );
}