import Image from "next/image";

import { MiroriWordmark } from "@/components/brand/mirori-wordmark";
import { cn } from "@/lib/utils/cn";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { MediaRefContent } from "@/types/content";

type SiteLogoProps = {
  /** Logo uploaded in Website settings. The built-in wordmark is used when empty. */
  logo?: MediaRefContent | null;
  /** Wordmark colour: dark for light backgrounds, light for dark ones. */
  variant: "dark" | "light";
  className?: string;
  priority?: boolean;
};

/** Always decorative: the link or heading around it carries the business name. */
export function SiteLogo({ logo, variant, className, priority }: SiteLogoProps) {
  const uploaded = resolveMediaRef(logo);
  if (!uploaded || uploaded.mediaType !== "image") {
    return (
      <MiroriWordmark variant={variant} decorative priority={priority} className={className} />
    );
  }
  return (
    <Image
      src={uploaded.url}
      alt=""
      width={uploaded.width ?? 480}
      height={uploaded.height ?? 137}
      priority={priority}
      // Logos are often SVG, which the image optimiser refuses.
      unoptimized
      className={cn("max-w-[12rem] object-contain", className)}
    />
  );
}
