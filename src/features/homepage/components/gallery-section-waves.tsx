/**
 * Soft layered aqua/blue waves behind the homepage gallery composition.
 */
export function GallerySectionWaves() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        className="absolute top-[-8%] left-[-6%] h-[70%] w-[55%] max-w-[42rem] opacity-90"
        viewBox="0 0 520 480"
        preserveAspectRatio="xMinYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="gallery-wave-l1" x1="0" y1="120" x2="460" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#40E0D0" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#63D7E8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#87CEEB" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gallery-wave-l2" x1="20" y1="40" x2="400" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52DCE0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#75D3EA" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          fill="url(#gallery-wave-l1)"
          d="M0 40 C 90 20, 160 90, 220 150 C 300 240, 340 310, 400 380 C 450 440, 500 460, 520 470 L 0 480 Z"
        />
        <path
          fill="url(#gallery-wave-l2)"
          d="M0 100 C 70 80, 130 140, 180 200 C 250 290, 290 350, 340 410 C 380 450, 430 465, 480 470 L 0 480 Z"
        />
      </svg>

      <svg
        className="absolute top-[5%] right-[-8%] h-[75%] w-[58%] max-w-[46rem] opacity-90"
        viewBox="0 0 520 480"
        preserveAspectRatio="xMaxYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="gallery-wave-r1" x1="520" y1="80" x2="40" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4665F0" stopOpacity="0.2" />
            <stop offset="40%" stopColor="#4A8FE7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#59D2FE" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gallery-wave-r2" x1="520" y1="160" x2="80" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#59D2FE" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#87CEEB" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          fill="url(#gallery-wave-r1)"
          d="M520 30 C 430 70, 370 130, 320 190 C 250 280, 210 340, 150 400 C 100 445, 50 460, 0 455 L 520 480 Z"
        />
        <path
          fill="url(#gallery-wave-r2)"
          d="M520 90 C 440 120, 385 175, 340 230 C 280 310, 240 360, 190 410 C 150 445, 100 460, 50 455 L 520 480 Z"
        />
      </svg>

      <svg
        className="absolute bottom-[-10%] left-[10%] h-[45%] w-[80%] max-w-[56rem] opacity-80"
        viewBox="0 0 960 280"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="gallery-wave-b" x1="0" y1="0" x2="960" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#40E0D0" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#59D2FE" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#4665F0" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          fill="url(#gallery-wave-b)"
          d="M0 160 C 160 80, 320 40, 480 90 C 640 140, 800 180, 960 120 L 960 280 L 0 280 Z"
        />
      </svg>
    </div>
  );
}
