"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

type Props = {
  lineOne: string;
  lineTwo: string;
};

type Phase = "line1" | "line2" | "hold";

const CHAR_MS_LINE1 = 42;
const CHAR_MS_LINE2 = 46;
const LINE_PAUSE_MS = 240;
const UNDERLINE_PAUSE_MS = 220;
const HOLD_MS = 3600;

/**
 * Looping typewriter for the brand intro heading.
 * Full semantic text stays in an sr-only heading sibling (see parent).
 * Visual animation is aria-hidden so screen readers are not double-announced.
 */
export function BrandIntroTypewriter({ lineOne, lineTwo }: Props) {
  const [phase, setPhase] = useState<Phase>("line1");
  const [chars1, setChars1] = useState(0);
  const [chars2, setChars2] = useState(0);
  const [underline, setUnderline] = useState(false);
  const [underlineKey, setUnderlineKey] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) {
        setReduced(true);
        setChars1(lineOne.length);
        setChars2(lineTwo.length);
        setPhase("hold");
        setUnderline(true);
      } else {
        setReduced(false);
      }
      setReady(true);
    };
    const frame = window.requestAnimationFrame(apply);
    mq.addEventListener("change", apply);
    return () => {
      window.cancelAnimationFrame(frame);
      mq.removeEventListener("change", apply);
    };
  }, [lineOne, lineTwo]);

  useEffect(() => {
    if (!ready || reduced) return;

    const clearTimers = () => {
      for (const id of timers.current) window.clearTimeout(id);
      timers.current = [];
    };

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.current.push(id);
    };

    clearTimers();

    if (phase === "line1") {
      if (chars1 >= lineOne.length) {
        later(() => setPhase("line2"), LINE_PAUSE_MS);
      } else {
        later(() => setChars1((n) => n + 1), CHAR_MS_LINE1);
      }
    } else if (phase === "line2") {
      if (chars2 >= lineTwo.length) {
        later(() => {
          setUnderline(true);
          setUnderlineKey((k) => k + 1);
        }, UNDERLINE_PAUSE_MS);
        later(() => setPhase("hold"), UNDERLINE_PAUSE_MS + 80);
      } else {
        later(() => setChars2((n) => n + 1), CHAR_MS_LINE2);
      }
    } else if (phase === "hold") {
      later(() => {
        setUnderline(false);
        setChars1(0);
        setChars2(0);
        setPhase("line1");
      }, HOLD_MS);
    }

    return clearTimers;
  }, [ready, reduced, phase, chars1, chars2, lineOne.length, lineTwo.length]);

  const showCaret = phase !== "hold" && !reduced;
  const caretOnLine1 = phase === "line1";
  const caretOnLine2 = phase === "line2";

  return (
    <div
      aria-hidden
      className="relative font-heading text-4xl leading-[1.15] font-medium text-navy-900 sm:text-5xl lg:text-[3.25rem]"
    >
      {/* Invisible full text reserves layout space — prevents CLS while typing */}
      <span className="invisible block" aria-hidden>
        {lineOne}
        <span className="mt-1 block font-heading font-medium italic">{lineTwo}</span>
      </span>

      <div className="absolute inset-x-0 top-0 text-center">
        <span className="block">
          {lineOne.slice(0, chars1)}
          {showCaret && caretOnLine1 ? <span className="mirori-type-caret" /> : null}
        </span>
        <span className="relative mt-1 inline-block font-heading font-medium text-brand-gradient italic">
          {lineTwo.slice(0, chars2)}
          {showCaret && caretOnLine2 ? <span className="mirori-type-caret" /> : null}
          <ScratchUnderline key={underlineKey} active={underline} label={lineTwo} />
        </span>
      </div>
    </div>
  );
}

/**
 * Realistic dry-brush / colour-scratch underline.
 * Uses the client brush PNG (recoloured via CSS filter) plus a soft pigment trail.
 */
function ScratchUnderline({
  active,
  label,
}: {
  active: boolean;
  label: string;
}) {
  const width = Math.min(300, Math.max(120, label.length * 16));

  return (
    <span
      className={cn(
        "mirori-scratch-underline pointer-events-none absolute top-[0.95em] left-1/2 block h-[0.38em] -translate-x-1/2",
        active && "is-drawn",
      )}
      style={{ width: `${width}px` }}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative mask asset; next/image unnecessary */}
      <img
        src="/images/brand/mirori-underline-scratch.png"
        alt=""
        className="mirori-scratch-underline__stroke"
        draggable={false}
      />
      <span className="mirori-scratch-underline__wave" />
    </span>
  );
}
