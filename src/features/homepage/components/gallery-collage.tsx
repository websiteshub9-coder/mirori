"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import { proposedRoutes } from "@/config/routes";
import { cn } from "@/lib/utils/cn";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  enableAutoRotation?: boolean;
};

type SlotConfig = {
  key: string;
  className: string;
  aspect: string;
  rotateMs: number;
  priority?: boolean;
  elevated?: boolean;
};

const SLOTS: SlotConfig[] = [
  {
    key: "left",
    className:
      "z-[12] w-[38%] max-w-[11rem] sm:w-[36%] sm:max-w-none top-[18%] left-[2%] rotate-[-5deg] max-[389px]:w-[34%]",
    aspect: "aspect-[3/4]",
    rotateMs: 11_000,
  },
  {
    key: "top-right",
    className:
      "z-[14] w-[36%] max-w-[10.5rem] sm:w-[34%] sm:max-w-none top-[3%] right-[2%] rotate-[3deg] max-[389px]:w-[32%]",
    aspect: "aspect-[4/3]",
    rotateMs: 13_000,
  },
  {
    key: "bottom-right",
    className:
      "z-[16] hidden w-[32%] sm:block sm:w-[30%] lg:w-[28%] bottom-[5%] right-[4%] rotate-[-2deg]",
    aspect: "aspect-[3/4]",
    rotateMs: 10_000,
  },
  {
    key: "centre",
    className:
      "z-[20] w-[54%] max-w-[15rem] sm:w-[50%] sm:max-w-none top-[16%] left-[23%] sm:left-[25%] rotate-[6deg] max-[389px]:w-[50%] max-[389px]:left-[25%]",
    aspect: "aspect-[5/5.5]",
    rotateMs: 8_000,
    priority: true,
    elevated: true,
  },
  {
    key: "far-left",
    className:
      "z-[10] hidden w-[24%] lg:block top-[60%] left-0 rotate-[4deg]",
    aspect: "aspect-[4/5]",
    rotateMs: 15_000,
  },
];

/**
 * Editorial Polaroid collage with independent crossfade rotation.
 * Image URLs are already loaded server-side — rotation only swaps references.
 */
export function GalleryCollage({ items, enableAutoRotation = true }: Props) {
  const pool = useMemo(() => items.filter(Boolean), [items]);
  const poolKey = useMemo(() => pool.map((item) => item._id).join("|"), [pool]);

  if (pool.length === 0) return null;

  return (
    <GalleryCollageRotator
      key={poolKey}
      pool={pool}
      enableAutoRotation={enableAutoRotation}
    />
  );
}

function GalleryCollageRotator({
  pool,
  enableAutoRotation,
}: {
  pool: GalleryItemContent[];
  enableAutoRotation: boolean;
}) {
  const activeSlots = useMemo(() => {
    if (pool.length <= 1) return SLOTS.filter((s) => s.key === "centre");
    if (pool.length === 2) return SLOTS.filter((s) => s.key === "centre" || s.key === "left");
    if (pool.length === 3) {
      return SLOTS.filter((s) => s.key === "centre" || s.key === "left" || s.key === "top-right");
    }
    if (pool.length === 4) return SLOTS.filter((s) => s.key !== "far-left");
    return SLOTS;
  }, [pool.length]);

  const [indices, setIndices] = useState(() =>
    assignDistinctIndices(activeSlots.length, pool.length),
  );
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!enableAutoRotation || reduced || paused || hidden || pool.length < 2) {
      return;
    }

    const timers = activeSlots.map((slot, slotIndex) =>
      window.setInterval(() => {
        setIndices((prev) => {
          const next = [...prev];
          const used = new Set(next.filter((_, i) => i !== slotIndex));
          let candidate = ((next[slotIndex] ?? 0) + 1) % pool.length;
          let guard = 0;
          while (used.has(candidate) && guard < pool.length) {
            candidate = (candidate + 1) % pool.length;
            guard += 1;
          }
          next[slotIndex] = candidate;
          return next;
        });
      }, slot.rotateMs),
    );

    return () => {
      for (const id of timers) window.clearInterval(id);
    };
  }, [activeSlots, enableAutoRotation, reduced, paused, hidden, pool.length]);

  return (
    <div
      className="relative mx-auto w-full max-w-xl lg:max-w-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="pointer-events-none absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(89,210,254,0.14),transparent_68%)] blur-2xl" />

      <div className="relative mx-auto aspect-[1.05/1] w-full max-w-[22rem] sm:aspect-[1.08/1] sm:max-w-[30rem] md:max-w-[34rem] lg:max-w-none">
        {activeSlots.map((slot, index) => {
          const item = pool[indices[index] ?? 0];
          if (!item) return null;
          return (
            <div key={slot.key} className={cn("absolute", slot.className)}>
              <RotatingPolaroid
                item={item}
                aspect={slot.aspect}
                priority={slot.priority}
                elevated={slot.elevated}
                animate={!reduced}
              />
            </div>
          );
        })}

        <span
          aria-hidden
          className="absolute top-[6%] left-[6%] z-[25] hidden h-10 w-10 items-center justify-center rounded-full border border-turquoise/25 bg-white/95 text-turquoise shadow-[0_10px_24px_rgba(16,38,75,0.1)] sm:inline-flex sm:h-11 sm:w-11"
        >
          <CameraIcon />
        </span>
        <span
          aria-hidden
          className="absolute right-[5%] bottom-[8%] z-[25] hidden h-10 w-10 items-center justify-center rounded-full border border-neon/20 bg-white/95 text-neon shadow-[0_10px_24px_rgba(16,38,75,0.1)] sm:inline-flex sm:h-11 sm:w-11"
        >
          <GalleryIcon />
        </span>
      </div>
    </div>
  );
}

function RotatingPolaroid({
  item,
  aspect,
  priority,
  elevated,
  animate,
}: {
  item: GalleryItemContent;
  aspect: string;
  priority?: boolean;
  elevated?: boolean;
  animate: boolean;
}) {
  const [displayed, setDisplayed] = useState(item);
  const [incoming, setIncoming] = useState<GalleryItemContent | null>(null);
  const [phase, setPhase] = useState<"idle" | "fade">("idle");
  const [trackedId, setTrackedId] = useState(item._id);
  const fadeTimer = useRef<number | null>(null);

  // Adjust local frames when the slot's photograph changes (React-approved render-time sync).
  if (item._id !== trackedId) {
    setTrackedId(item._id);
    if (!animate) {
      setDisplayed(item);
      setIncoming(null);
      setPhase("idle");
    } else {
      setIncoming(item);
      setPhase("fade");
    }
  }

  useEffect(() => {
    if (phase !== "fade" || !incoming) return;

    fadeTimer.current = window.setTimeout(() => {
      setDisplayed(incoming);
      setIncoming(null);
      setPhase("idle");
    }, 720);

    return () => {
      if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    };
  }, [phase, incoming]);

  return (
    <Link
      href={proposedRoutes.gallery}
      aria-label={item.title ? `View gallery — ${item.title}` : "View full gallery"}
      className={cn(
        "group relative block overflow-hidden rounded-[1.25rem] border-[5px] border-[#fffaf4] bg-[#fffaf4]",
        "shadow-[0_14px_36px_rgba(16,38,75,0.12),0_2px_8px_rgba(16,38,75,0.06)]",
        "transition-[transform,box-shadow] duration-[var(--motion-normal)] ease-[var(--motion-ease)]",
        "hover:z-30 hover:scale-[1.02] hover:shadow-[0_20px_44px_rgba(16,38,75,0.16)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon",
        "motion-reduce:transition-none motion-reduce:hover:scale-100",
        elevated && "shadow-[0_20px_48px_rgba(16,38,75,0.16),0_4px_12px_rgba(16,38,75,0.08)]",
        aspect,
      )}
    >
      <div className="absolute inset-0">
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-700 ease-out",
            phase === "fade" ? "opacity-0" : "opacity-100",
          )}
        >
          <GalleryMedia
            item={displayed}
            className="h-full w-full"
            sizes="(max-width: 768px) 55vw, 28vw"
            priority={priority}
            showPlayIndicator={false}
            imageClassName="object-cover transition duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
        {incoming ? (
          <div
            className={cn(
              "absolute inset-0 transition-[opacity,transform] duration-700 ease-out",
              phase === "fade" ? "scale-100 opacity-100" : "scale-[1.02] opacity-0",
            )}
          >
            <GalleryMedia
              item={incoming}
              className="h-full w-full"
              sizes="(max-width: 768px) 55vw, 28vw"
              showPlayIndicator={false}
              imageClassName="object-cover"
            />
          </div>
        ) : null}
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-[0.95rem] ring-1 ring-inset ring-white/40" />
    </Link>
  );
}

function assignDistinctIndices(slotCount: number, poolSize: number): number[] {
  if (poolSize <= 0 || slotCount <= 0) return [];
  if (poolSize >= slotCount) {
    return Array.from({ length: slotCount }, (_, i) => i);
  }
  return Array.from({ length: slotCount }, (_, i) => i % poolSize);
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.55">
      <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.55">
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M3.5 15.5l4.2-3.4 3.1 2.4 4-4.2 5.7 5.2" />
      <circle cx="9" cy="9.5" r="1.4" />
    </svg>
  );
}
