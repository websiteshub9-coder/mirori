import Link from "next/link";
import { PortableText, stegaClean, type PortableTextComponents } from "next-sanity";

import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { MediaRefContent } from "@/types/content";

type Props = {
  value: unknown;
  className?: string;
  /** Article pages keep H2/H3. Section copy demotes them so the section heading stays the H2. */
  headings?: "article" | "demoted";
  /** Extra kinds of content a page supports, such as the cookie list. */
  types?: PortableTextComponents["types"];
};

const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;

function buildComponents(headings: "article" | "demoted"): PortableTextComponents {
  return {
    block: {
      normal: ({ children }) => (
        <p className="font-sans text-base leading-relaxed text-secondary-text sm:text-[1.05rem]">{children}</p>
      ),
      h2: ({ children }) =>
        headings === "article" ? (
          <h2 className="pt-2 font-heading text-2xl leading-snug font-medium text-navy-text sm:text-3xl">{children}</h2>
        ) : (
          <h3 className="pt-2 font-heading text-2xl leading-snug font-medium text-navy-text sm:text-3xl">{children}</h3>
        ),
      h3: ({ children }) =>
        headings === "article" ? (
          <h3 className="pt-2 font-heading text-xl leading-snug font-medium text-navy-text sm:text-2xl">{children}</h3>
        ) : (
          <h4 className="pt-2 font-heading text-xl leading-snug font-medium text-navy-text sm:text-2xl">{children}</h4>
        ),
      h4: ({ children }) => (
        <h4 className="pt-1 font-sans text-sm font-semibold tracking-[0.14em] text-navy-text uppercase">{children}</h4>
      ),
      blockquote: ({ children }) => (
        <blockquote className="border-l-2 border-turquoise pl-5 font-serif text-xl leading-relaxed text-navy-text italic">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="list-disc space-y-2 pl-5 font-sans text-base leading-relaxed text-secondary-text marker:text-turquoise">
          {children}
        </ul>
      ),
      number: ({ children }) => (
        <ol className="list-decimal space-y-2 pl-5 font-sans text-base leading-relaxed text-secondary-text marker:text-neon">
          {children}
        </ol>
      ),
    },
    marks: {
      strong: ({ children }) => <strong className="font-semibold text-navy-text">{children}</strong>,
      em: ({ children }) => <em>{children}</em>,
      underline: ({ children }) => <span className="underline underline-offset-4">{children}</span>,
      link: ({ value, children }) => {
        const href = stegaClean(String((value as { href?: string } | undefined)?.href ?? "")).trim();
        if (!SAFE_HREF.test(href)) return <>{children}</>;
        const newTab = Boolean((value as { openInNewTab?: boolean } | undefined)?.openInNewTab);
        const className =
          "font-medium text-neon-deep underline decoration-turquoise/50 underline-offset-4 transition-colors hover:decoration-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";
        if (href.startsWith("/") || href.startsWith("#")) {
          return (
            <Link href={href} className={className} target={newTab ? "_blank" : undefined}>
              {children}
            </Link>
          );
        }
        return (
          <a href={href} className={className} target={newTab ? "_blank" : undefined} rel="noopener noreferrer">
            {children}
          </a>
        );
      },
    },
    types: {
      mediaRef: ({ value }) => (
        <figure className="overflow-hidden rounded-[1.25rem] shadow-[var(--shadow-soft)] ring-1 ring-subtle-border">
          <CmsImage
            media={value as MediaRefContent}
            fill
            className="aspect-[3/2] w-full"
            sizes="(max-width: 1023px) calc(100vw - 3rem), 640px"
          />
        </figure>
      ),
    },
  };
}

/**
 * Full Portable Text renderer for editorial copy. Raw HTML is never rendered.
 * Section copy demotes headings; article pages keep H2 and H3.
 */
export function PortableTextBody({ value, className, headings = "demoted", types }: Props) {
  if (!Array.isArray(value) || value.length === 0) return null;
  const components = buildComponents(headings);
  return (
    <div className={cn("space-y-5", className)}>
      <PortableText
        value={value as Parameters<typeof PortableText>[0]["value"]}
        components={types ? { ...components, types: { ...components.types, ...types } } : components}
      />
    </div>
  );
}
