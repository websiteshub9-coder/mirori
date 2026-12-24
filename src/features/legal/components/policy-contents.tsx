"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

import { cn } from "@/lib/utils/cn";

type Props = { items: Array<{ id: string; title: string }> };

/** Table of contents. A side column on large screens, a folding list on small ones. */
export function PolicyContents({ items }: Props) {
  const [active, setActive] = useState(items[0]?.id);
  const column = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    // The section crossing a thin band near the top of the screen is the one being read.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((item) => item.isIntersecting);
        if (entry) setActive(entry.target.id);
      },
      { rootMargin: "-18% 0px -78% 0px" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    // Keeps the current entry in view inside a long column, without moving the page.
    const list = column.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link) return;
    const top = link.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + link.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - list.clientHeight / 2;
    }
  }, [active]);

  const links = (onPick?: (event: MouseEvent<HTMLAnchorElement>) => void) =>
    items.map(({ id, title }, index) => (
      <li key={id}>
        <a
          href={`#${id}`}
          aria-current={active === id ? "location" : undefined}
          onClick={onPick}
          className={cn(
            "flex min-h-9 items-baseline gap-3 border-l-2 py-1.5 pl-4 font-sans text-sm leading-snug transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
            active === id
              ? "border-champagne-deep font-semibold text-navy-text"
              : "border-cream-line text-secondary-text hover:border-champagne hover:text-navy-text",
          )}
        >
          <span aria-hidden className="w-5 shrink-0 text-xs text-champagne-deep tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          {title}
        </a>
      </li>
    ));

  return (
    <nav aria-label="On this page">
      <details
        className="group rounded-2xl border border-cream-line bg-white/75 shadow-[0_14px_36px_rgba(16,38,75,0.07)] backdrop-blur-md lg:hidden"
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 font-sans text-sm font-semibold text-navy-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon [&::-webkit-details-marker]:hidden">
          On this page
          <span aria-hidden className="text-champagne-deep transition-transform duration-200 group-open:rotate-180">
            ▾
          </span>
        </summary>
        <ol className="px-5 pb-5">{links((event) => event.currentTarget.closest("details")?.removeAttribute("open"))}</ol>
      </details>

      <div className="hidden lg:block">
        <p className="font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-champagne-deep uppercase">
          On this page
        </p>
        <ol ref={column} className="mt-4 max-h-[calc(100vh-9rem)] overflow-y-auto overscroll-contain pr-2">
          {links()}
        </ol>
      </div>
    </nav>
  );
}
