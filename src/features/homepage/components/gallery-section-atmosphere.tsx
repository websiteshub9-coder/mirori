/**
 * Restrained ivory / ice atmosphere for the homepage gallery.
 * Replaces the previous oversized wave artwork.
 */
export function GallerySectionAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#faf8f4_0%,#f4f8fc_42%,#f7fbff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_40%,rgba(64,224,208,0.1),transparent_48%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_48%,rgba(89,210,254,0.12),transparent_50%)]" />
      <div className="absolute top-[18%] right-[12%] h-[min(42vw,22rem)] w-[min(42vw,22rem)] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.85)_0%,rgba(230,244,255,0.35)_45%,transparent_72%)] blur-sm" />
      <div className="absolute bottom-[8%] left-[28%] h-40 w-40 rounded-full border border-turquoise/10 opacity-60" />
      <div className="absolute top-[28%] left-[8%] h-24 w-24 rounded-full border border-vivid-sky/10 opacity-50" />

      <Sparkle className="absolute top-[22%] left-[14%] h-3 w-3 text-turquoise/55" />
      <Sparkle className="absolute top-[36%] right-[18%] h-2.5 w-2.5 text-vivid-sky/50" />
      <Sparkle className="absolute bottom-[24%] right-[28%] h-2 w-2 text-turquoise/40" />
      <Sparkle className="absolute top-[58%] left-[42%] h-2 w-2 text-neon/35" />
    </div>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0.5 L9.1 6.2 L14.5 8 L9.1 9.8 L8 15.5 L6.9 9.8 L1.5 8 L6.9 6.2 Z" />
    </svg>
  );
}
