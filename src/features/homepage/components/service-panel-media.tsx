"use client";

import { useEffect, useRef, useState } from "react";

import { CmsImage } from "@/components/media/cms-image";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { resolveMediaRef } from "@/sanity/lib/media";
import { cn } from "@/lib/utils/cn";
import type { MediaRefContent, ServicePanelVideoContent } from "@/types/content";

type Props = {
  heroMedia?: MediaRefContent | null;
  panelVideo?: ServicePanelVideoContent | null;
  priority?: boolean;
  sizes: string;
  className?: string;
  imageClassName?: string;
};

/**
 * Homepage service-panel background: image by default, optional muted looping video.
 * Video plays only while visible; reduced-motion prefers the poster/image.
 */
export function ServicePanelMedia({
  heroMedia,
  panelVideo,
  priority = false,
  sizes,
  className,
  imageClassName,
}: Props) {
  const videoUrl = resolvePanelVideoUrl(panelVideo);
  const posterMedia = panelVideo?.poster ?? heroMedia;
  const objectPosition = hotspotObjectPosition(posterMedia);
  const mediaStyle = objectPosition ? { objectPosition } : undefined;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || !videoUrl || reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: "120px 0px", threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [videoUrl, reduced]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl || reduced) return;

    if (inView) {
      const play = video.play();
      if (play && typeof play.catch === "function") {
        play.catch(() => {
          /* Autoplay may be blocked — poster remains visible. */
        });
      }
    } else {
      video.pause();
    }
  }, [inView, videoUrl, reduced]);

  const showVideo = Boolean(videoUrl) && !reduced;

  return (
    <div ref={containerRef} className={cn("absolute inset-0 z-0 h-full w-full", className)}>
      {posterMedia ? (
        <CmsImage
          media={posterMedia}
          fill
          priority={priority}
          sizes={sizes}
          quality={90}
          imageStyle={mediaStyle}
          className="absolute inset-0 h-full w-full"
          imageClassName={cn(
            "object-cover object-center",
            showVideo && videoReady ? "opacity-0" : "opacity-100",
            imageClassName,
          )}
        />
      ) : (
        <div className="absolute inset-0 bg-navy-800" />
      )}

      {showVideo && videoUrl ? (
        <video
          ref={videoRef}
          className={cn(
            "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500",
            videoReady ? "opacity-100" : "opacity-0",
            imageClassName,
          )}
          style={mediaStyle}
          src={inView || priority ? videoUrl : undefined}
          poster={undefined}
          muted
          loop
          playsInline
          autoPlay={inView}
          preload={priority ? "metadata" : "none"}
          controls={false}
          disablePictureInPicture
          aria-hidden
          tabIndex={-1}
          onLoadedData={() => setVideoReady(true)}
        />
      ) : null}
    </div>
  );
}

export function resolvePanelVideoUrl(
  panelVideo?: ServicePanelVideoContent | null,
): string | null {
  if (!panelVideo) return null;

  const r2 = panelVideo.r2;
  if (r2?.mediaType === "video" && r2.publicUrl?.trim()) {
    return r2.publicUrl.trim();
  }

  const sanityUrl = panelVideo.file?.asset?.url?.trim();
  if (sanityUrl) return sanityUrl;

  return null;
}

export function hasServicePanelVideo(
  panelVideo?: ServicePanelVideoContent | null,
): boolean {
  return Boolean(resolvePanelVideoUrl(panelVideo));
}

/** Resolve poster for reduced-motion / loading fallback. */
export function resolvePanelPoster(
  panelVideo?: ServicePanelVideoContent | null,
  heroMedia?: MediaRefContent | null,
) {
  return resolveMediaRef(panelVideo?.poster ?? heroMedia);
}
