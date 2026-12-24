"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { trackEvent } from "@/lib/analytics/events";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import {
  galleryAltText,
  galleryDisplayMedia,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { resolveMediaRef } from "@/sanity/lib/media";
import { cn } from "@/lib/utils/cn";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  /** Link each photo to its related experience page (off where the page is that experience). */
  showServiceLink?: boolean;
};

const SWIPE_THRESHOLD_PX = 48;

/**
 * Premium floating glass lightbox for gallery photographs.
 * Keeps a single dialog mounted; media crossfades via CSS key on item id.
 */
export function GalleryLightbox({
  items,
  index,
  onClose,
  onChangeIndex,
  showServiceLink = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const open = index !== null && items[index] != null;
  const item = open ? items[index]! : null;

  const go = useCallback(
    (delta: number) => {
      if (index === null || items.length <= 1) return;
      const next = (index + delta + items.length) % items.length;
      trackEvent("gallery_navigation", { direction: delta > 0 ? "next" : "previous" });
      onChangeIndex(next);
    },
    [index, items.length, onChangeIndex],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      }
      closeButtonRef.current?.focus();
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    if (dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
    previouslyFocused.current?.focus?.();
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, go, onClose]);

  const itemId = item?._id;
  const viewed = useRef(new Set<string>());
  useEffect(() => {
    if (!open || !itemId) {
      viewed.current.clear();
      return;
    }
    // "Open" is the photo the visitor picked; "view" is each photo seen before closing.
    if (viewed.current.size === 0) trackEvent("gallery_item_open", { item_id: itemId });
    if (viewed.current.has(itemId)) return;
    viewed.current.add(itemId);
    trackEvent("gallery_item_view", { item_id: itemId });
  }, [open, itemId]);

  function onDialogClose() {
    onClose();
  }

  function onDialogClick(event: ReactMouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) onClose();
  }

  function onDialogKeyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Tab" && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], video, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function onPointerDown(event: ReactPointerEvent) {
    if (event.pointerType === "mouse") return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: ReactPointerEvent) {
    if (event.pointerType === "mouse" || !pointerStart.current) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? 1 : -1);
  }

  if (!item) {
    return (
      <dialog
        ref={dialogRef}
        className="mirori-gallery-lightbox fixed inset-0 z-50 m-0 max-h-none max-w-none border-0 bg-transparent p-0 backdrop:bg-transparent"
      />
    );
  }

  const displayMedia = galleryDisplayMedia(item);
  const video = isGalleryVideo(item);
  const videoUrl = video ? resolveMediaRef(item.media)?.url : null;
  const posterUrl = resolveMediaRef(item.posterImage)?.url;
  const category = item.category?.title;
  const service =
    showServiceLink && item.relatedService?.slug?.trim() && item.relatedService.title?.trim()
      ? { title: item.relatedService.title, href: servicePathFromSlug(item.relatedService.slug) }
      : null;
  const meta = [category, item.locationLabel, service ? null : item.relatedService?.title]
    .filter(Boolean)
    .join(" · ");
  const caption = item.caption?.trim() || item.description?.trim() || null;
  const showNav = items.length > 1;

  return (
    <dialog
      ref={dialogRef}
      onClose={onDialogClose}
      onClick={onDialogClick}
      onKeyDown={onDialogKeyDown}
      aria-labelledby={titleId}
      className={cn(
        "mirori-gallery-lightbox fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center",
        "border-0 bg-transparent p-0 open:flex",
        "backdrop:bg-[rgba(250,248,244,0.52)] backdrop:backdrop-blur-[10px] backdrop:backdrop-saturate-125",
      )}
    >
      <div
        role="document"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className={cn(
          "mirori-gallery-lightbox-card relative mx-3 flex w-full max-w-[min(56rem,calc(100vw-1.5rem))] flex-col",
          "max-h-[min(92dvh,56rem)] overflow-hidden rounded-[1.4rem] sm:mx-6 sm:rounded-[1.55rem]",
          "border border-white/55 bg-white/55 text-navy-text shadow-[0_24px_80px_rgba(16,38,75,0.18),0_2px_0_rgba(255,255,255,0.45)_inset]",
          "backdrop-blur-2xl backdrop-saturate-150",
        )}
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-2 sm:px-5 sm:pt-5">
          <div className="min-w-0 pr-2">
            <p
              id={titleId}
              className="truncate font-heading text-lg leading-tight text-navy-text sm:text-xl"
            >
              {item.title?.trim() || "Gallery"}
            </p>
            {meta ? (
              <p className="mt-1 truncate font-sans text-xs tracking-wide text-secondary-text">
                {meta}
              </p>
            ) : null}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className={cn(
              "mirori-glass-control shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full",
              "border border-white/60 bg-white/45 text-navy-text shadow-[0_8px_20px_rgba(16,38,75,0.08)]",
              "backdrop-blur-md transition-[transform,opacity,background-color] duration-200 ease-[var(--motion-ease)]",
              "hover:scale-[1.04] hover:bg-white/70 hover:opacity-100",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
              "active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100",
            )}
            aria-label="Close gallery preview"
          >
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-5">
          {showNav ? (
            <button
              type="button"
              onClick={() => go(-1)}
              className={cn(
                "mirori-glass-control absolute left-2 z-10 hidden h-11 w-11 items-center justify-center rounded-full sm:inline-flex",
                "border border-white/60 bg-white/50 text-navy-text shadow-[0_8px_20px_rgba(16,38,75,0.1)]",
                "backdrop-blur-md transition-[transform,opacity,background-color] duration-200",
                "hover:scale-[1.05] hover:bg-white/75",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                "motion-reduce:transition-none motion-reduce:hover:scale-100",
              )}
              aria-label="Previous photograph"
            >
              <span aria-hidden className="text-lg leading-none">
                ‹
              </span>
            </button>
          ) : null}

          <div className="mirori-gallery-lightbox-media relative flex max-h-[min(68dvh,40rem)] w-full max-w-4xl items-center justify-center py-2">
            {video && videoUrl ? (
              <video
                key={item._id}
                controls
                playsInline
                preload="metadata"
                poster={posterUrl}
                className="max-h-[min(68dvh,40rem)] max-w-full rounded-[1.1rem] bg-navy-950/5 object-contain"
                aria-label={galleryAltText(item)}
              >
                <source src={videoUrl} />
                Your browser does not support embedded video.
              </video>
            ) : displayMedia ? (
              <CmsImage
                key={item._id}
                media={displayMedia}
                alt={galleryAltText(item)}
                sizes="(max-width: 768px) 92vw, min(56rem, 80vw)"
                className="h-auto max-h-[min(68dvh,40rem)] w-auto max-w-full rounded-[1.1rem]"
                imageClassName="h-auto max-h-[min(68dvh,40rem)] w-auto max-w-full object-contain"
                priority
              />
            ) : (
              <p className="font-sans text-sm text-secondary-text">Media unavailable</p>
            )}
          </div>

          {showNav ? (
            <button
              type="button"
              onClick={() => go(1)}
              className={cn(
                "mirori-glass-control absolute right-2 z-10 hidden h-11 w-11 items-center justify-center rounded-full sm:inline-flex",
                "border border-white/60 bg-white/50 text-navy-text shadow-[0_8px_20px_rgba(16,38,75,0.1)]",
                "backdrop-blur-md transition-[transform,opacity,background-color] duration-200",
                "hover:scale-[1.05] hover:bg-white/75",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                "motion-reduce:transition-none motion-reduce:hover:scale-100",
              )}
              aria-label="Next photograph"
            >
              <span aria-hidden className="text-lg leading-none">
                ›
              </span>
            </button>
          ) : null}
        </div>

        <div
          className="flex flex-col items-center gap-3 px-4 pt-2 pb-4 sm:flex-row sm:justify-between sm:px-5 sm:pb-5"
          aria-live="polite"
        >
          <div className="min-w-0 text-center sm:text-left">
            {caption ? (
              <p className="mx-auto max-w-xl font-sans text-sm leading-relaxed text-secondary-text sm:mx-0">
                {caption}
              </p>
            ) : (
              <span className="sr-only">No caption</span>
            )}
            {service ? (
              <Link
                href={service.href}
                className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 rounded-sm font-sans text-sm font-semibold text-neon transition-colors duration-[var(--motion-fast)] hover:text-navy-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              >
                Explore {service.title}
                <span aria-hidden>→</span>
              </Link>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {showNav ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className={cn(
                    "mirori-glass-control inline-flex h-10 w-10 items-center justify-center rounded-full sm:hidden",
                    "border border-white/60 bg-white/50 text-navy-text",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                  )}
                  aria-label="Previous photograph"
                >
                  <span aria-hidden>‹</span>
                </button>
                <p className="font-sans text-xs tracking-[0.14em] text-secondary-text tabular-nums">
                  {index! + 1} / {items.length}
                </p>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className={cn(
                    "mirori-glass-control inline-flex h-10 w-10 items-center justify-center rounded-full sm:hidden",
                    "border border-white/60 bg-white/50 text-navy-text",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
                  )}
                  aria-label="Next photograph"
                >
                  <span aria-hidden>›</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </dialog>
  );
}
