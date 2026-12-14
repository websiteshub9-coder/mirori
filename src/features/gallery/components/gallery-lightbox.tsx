"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import { CmsImage } from "@/components/media/cms-image";
import {
  galleryAltText,
  galleryDisplayMedia,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
};

export function GalleryLightbox({ items, index, onClose, onChangeIndex }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const open = index !== null && items[index] != null;
  const item = open ? items[index]! : null;

  const go = useCallback(
    (delta: number) => {
      if (index === null || items.length === 0) return;
      const next = (index + delta + items.length) % items.length;
      onChangeIndex(next);
    },
    [index, items.length, onChangeIndex],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) dialog.showModal();
      closeButtonRef.current?.focus();
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    if (dialog.open) dialog.close();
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

  function onDialogClose() {
    onClose();
  }

  function onDialogKeyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Tab" && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], video, [tabindex]:not([tabindex="-1"])',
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

  if (!item) {
    return <dialog ref={dialogRef} className="fixed inset-0 z-50 m-0 max-h-none max-w-none bg-transparent p-0 backdrop:bg-navy-950/80" />;
  }

  const displayMedia = galleryDisplayMedia(item);
  const video = isGalleryVideo(item);
  const videoUrl = video ? resolveMediaRef(item.media)?.url : null;
  const posterUrl = resolveMediaRef(item.posterImage)?.url;
  const category = item.category?.title;
  const meta = [category, item.locationLabel, item.relatedService?.title]
    .filter(Boolean)
    .join(" · ");

  return (
    <dialog
      ref={dialogRef}
      onClose={onDialogClose}
      onKeyDown={onDialogKeyDown}
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-transparent p-0 backdrop:bg-navy-950/85 open:flex"
    >
      <div className="relative flex h-full w-full flex-col bg-navy-950/95 text-ivory-50">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p id={titleId} className="truncate font-serif text-lg sm:text-xl">
              {item.title?.trim() || "Gallery"}
            </p>
            {meta ? <p className="truncate text-xs text-ivory-200">{meta}</p> : null}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
          >
            Close
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-8">
          {items.length > 1 ? (
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 z-10 rounded-md bg-navy-900/80 px-3 py-2 text-sm ring-1 ring-white/15 hover:bg-navy-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 sm:left-4"
              aria-label="Previous image"
            >
              Prev
            </button>
          ) : null}

          <div className="relative flex h-full max-h-[calc(100vh-9rem)] w-full max-w-5xl items-center justify-center">
            {video && videoUrl ? (
              <video
                key={item._id}
                controls
                playsInline
                preload="metadata"
                poster={posterUrl}
                className="max-h-full max-w-full rounded-[1rem] bg-black"
                aria-label={galleryAltText(item)}
              >
                <source src={videoUrl} />
                Your browser does not support embedded video.
              </video>
            ) : displayMedia ? (
              <CmsImage
                media={displayMedia}
                alt={galleryAltText(item)}
                sizes="100vw"
                className="h-auto max-h-[calc(100vh-9rem)] w-auto max-w-full rounded-[1rem]"
                imageClassName="h-auto max-h-[calc(100vh-9rem)] w-auto max-w-full object-contain"
                priority
              />
            ) : (
              <p className="text-sm text-ivory-200">Media unavailable</p>
            )}
          </div>

          {items.length > 1 ? (
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 z-10 rounded-md bg-navy-900/80 px-3 py-2 text-sm ring-1 ring-white/15 hover:bg-navy-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 sm:right-4"
              aria-label="Next image"
            >
              Next
            </button>
          ) : null}
        </div>

        <div className="px-4 pb-5 text-center sm:px-6" aria-live="polite">
          {item.caption ? (
            <p className="mx-auto max-w-2xl text-sm text-ivory-200">{item.caption}</p>
          ) : item.description ? (
            <p className="mx-auto max-w-2xl text-sm text-ivory-200">{item.description}</p>
          ) : null}
          {items.length > 1 ? (
            <p className="mt-2 text-xs text-ivory-300">
              {index! + 1} of {items.length}
            </p>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
