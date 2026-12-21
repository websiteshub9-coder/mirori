type Props = {
  /** Prefix for the SVG gradient ids, unique per page section. */
  idPrefix: string;
};

/** Layered brand waves that fade a light hero into the soft-white page below. */
export function HeroWaves({ idPrefix }: Props) {
  const waveA = `${idPrefix}-wave-a`;
  const waveB = `${idPrefix}-wave-b`;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-48">
      <svg
        className="mirori-hero-wave-left absolute inset-0 h-full w-full"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={waveA} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#40e0d0" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#59d2fe" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#4665f0" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={waveB} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#87ceeb" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#40e0d0" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path
          d="M0 120C180 70 360 60 560 100s420 90 620 50c110-22 190-50 260-70v120H0z"
          fill={`url(#${waveB})`}
        />
        <path
          d="M0 150c200-50 420-70 640-30s400 70 560 40c90-17 170-40 240-60v100H0z"
          fill={`url(#${waveA})`}
        />
      </svg>
      <svg
        className="mirori-hero-wave-right absolute inset-0 h-full w-full"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0 172c240-38 480-44 720-18s480 40 720 6v40H0z"
          fill="var(--color-soft-white)"
        />
      </svg>
    </div>
  );
}
