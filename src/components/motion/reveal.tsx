"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils/cn";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Render as a list item when wrapping `<ul>` children. */
  as?: "div" | "li";
  /** Stagger delay in ms when used in a group. */
  delayMs?: number;
  /** Fraction of element that must be visible (0–1). */
  threshold?: number;
  /** Root margin for earlier/later triggers. */
  rootMargin?: string;
  style?: CSSProperties;
};

/**
 * Progressive-enhancement reveal:
 * - SSR / no-JS / reduced-motion / above-fold: content stays fully visible.
 * - Client below-fold: arms opacity-0 once, then reveals on first intersection.
 */
export function Reveal({
  children,
  className,
  as = "div",
  delayMs = 0,
  threshold = 0.12,
  rootMargin = "0px 0px -8% 0px",
  style: styleProp,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | HTMLLIElement | null>(null);
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const rect = node.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const alreadyInView = rect.top < vh * 0.9 && rect.bottom > 0;

    // Keep above-fold content visible — only animate on scroll into view
    if (alreadyInView) {
      return;
    }

    let cancelled = false;
    const armId = window.setTimeout(() => {
      if (!cancelled) setArmed(true);
    }, 0);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    return () => {
      cancelled = true;
      window.clearTimeout(armId);
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  const style =
    delayMs > 0
      ? ({ ...styleProp, ["--reveal-delay"]: `${delayMs}ms` } as CSSProperties)
      : styleProp;

  const classNames = cn(
    armed && "mirori-reveal",
    armed && visible && "is-visible",
    className,
  );

  if (as === "li") {
    return (
      <li
        ref={(node) => {
          ref.current = node;
        }}
        className={classNames}
        style={style}
      >
        {children}
      </li>
    );
  }

  return (
    <div
      ref={(node) => {
        ref.current = node;
      }}
      className={classNames}
      style={style}
    >
      {children}
    </div>
  );
}
