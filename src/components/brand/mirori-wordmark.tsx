import Image from "next/image";

import { brandAssets } from "@/config/brand";
import { cn } from "@/lib/utils/cn";

type MiroriWordmarkProps = {
  /** Brand gradient for light surfaces; white for dark surfaces. */
  variant?: "dark" | "light";
  className?: string;
  /**
   * When true, hide from assistive tech (use when a parent already provides
   * the accessible name, e.g. a link with aria-label).
   */
  decorative?: boolean;
  /** Prefer "img" for CSS background-style watermark sizing. */
  priority?: boolean;
};

/**
 * Official MIRORI typographic wordmark — vector asset, not live text.
 * Geometry is shared across header, footer logo, and footer watermark.
 */
export function MiroriWordmark({
  variant = "dark",
  className,
  decorative = false,
  priority = false,
}: MiroriWordmarkProps) {
  const src =
    variant === "light" ? brandAssets.wordmarkLight : brandAssets.wordmark;

  return (
    <Image
      src={src}
      alt={decorative ? "" : "Mirori"}
      width={481}
      height={137}
      priority={priority}
      unoptimized
      className={cn("h-auto w-auto", className)}
      aria-hidden={decorative || undefined}
    />
  );
}
