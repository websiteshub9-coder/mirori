import Link from "next/link";
import { PortableText, stegaClean, type PortableTextComponents } from "next-sanity";

import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { MediaRefContent } from "@/types/content";

type Props = {
  value: unknown;
  className?: string;
};

const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="font-sans text-base leading-relaxed text-secondary-text sm:text-[1.05rem]">{children}</p>
    ),
    h2: ({ children }) => (
      <h3 className="pt-2 font-serif text-2xl leading-snug font-medium text-navy-text sm:text-3xl">{children}</h3>
    ),
    h3: ({ children }) => (
      <h3 className="pt-2 font-serif text-xl leading-snug font-medium text-navy-text sm:text-2xl">{children}</h3>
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
    link: ({ value, children }) => {
      const href = stegaClean(String((value as { href?: string } | undefined)?.href ?? "")).trim();
      if (!SAFE_HREF.test(href)) return <>{children}</>;
      const newTab = Boolean((value as { openInNewTab?: boolean } | undefined)?.openInNewTab);
      const className =
        "font-medium text-neon underline decoration-turquoise/50 underline-offset-4 transition-colors hover:decoration-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";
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

/**
 * Full Portable Text renderer for editorial copy: headings (demoted one level below the section
 * heading), lists, quotes, safe links and embedded images. Raw HTML is never rendered.
 */
export function PortableTextBody({ value, className }: Props) {
  if (!Array.isArray(value) || value.length === 0) return null;
  return (
    <div className={cn("space-y-5", className)}>
      <PortableText value={value as Parameters<typeof PortableText>[0]["value"]} components={components} />
    </div>
  );
}
