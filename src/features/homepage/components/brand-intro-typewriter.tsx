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
const UNDERLINE_PAUSE_MS = 200;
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
      }
      setReady(true);
    };
    const frame = window.requestAnimationFrame(apply);
    mq.addEventListener("change", apply);
    return () => {
      window.cancelAnimationFrame(frame);
      mq.removeEventListener("change", apply);
    };
  }, [lineOne.length, lineTwo.length]);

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
      className="relative font-serif text-4xl leading-[1.15] font-medium text-navy-text sm:text-5xl lg:text-[3.15rem]"
    >
      {/* Invisible full text reserves layout space — prevents CLS while typing */}
      <span className="invisible block" aria-hidden>
        {lineOne}
        <span className="mt-1 block font-serif font-medium italic">{lineTwo}</span>
      </span>

      <div className="absolute inset-x-0 top-0">
        <span>
          {lineOne.slice(0, chars1)}
          {showCaret && caretOnLine1 ? <span className="mirori-type-caret" /> : null}
        </span>
        <span className="relative mt-1 block font-serif font-medium text-brand-gradient italic">
          {lineTwo.slice(0, chars2)}
          {showCaret && caretOnLine2 ? <span className="mirori-type-caret" /> : null}
          <HandDrawnUnderline key={underlineKey} active={underline} />
        </span>
      </div>
    </div>
  );
}

function HandDrawnUnderline({ active }: { active: boolean }) {
  return (
    <svg
      className={cn(
        "mirori-hand-underline pointer-events-none absolute top-[0.92em] left-1/2 h-[0.55em] w-[105%] max-w-[11rem] -translate-x-1/2 overflow-visible sm:max-w-[13rem]",
        active && "is-drawn",
      )}
      viewBox="0 0 140 18"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="mirori-underline-grad" x1="0" y1="0" x2="140" y2="0">
          <stop offset="0%" stopColor="#40E0D0" />
          <stop offset="50%" stopColor="#59D2FE" />
          <stop offset="100%" stopColor="#4665F0" />
        </linearGradient>
      </defs>
      <path
        pathLength="1"
        d="M3 11.5 C 18 4.2, 36 15.8, 55 8.6 C 74 1.8, 92 14.2, 112 7.4 C 122 4.2, 130 9.8, 137 6.5"
        stroke="url(#mirori-underline-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
