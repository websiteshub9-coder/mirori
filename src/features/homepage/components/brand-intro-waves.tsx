/**
 * Layered left/right flowing wave illustration for the brand intro.
 * Decorative only — sits behind copy with pointer-events: none.
 */
export function BrandIntroWaves() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Left turquoise → aqua ribbons */}
      <svg
        className="mirori-hero-wave-left absolute top-0 left-0 h-full w-[58%] max-w-[40rem] sm:w-[50%] lg:w-[46%]"
        viewBox="0 0 520 480"
        preserveAspectRatio="xMinYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mirori-wave-l1" x1="0" y1="240" x2="480" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#40E0D0" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#52DCE0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#63D7E8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mirori-wave-l2" x1="0" y1="200" x2="420" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52DCE0" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#63D7E8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#75D3EA" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mirori-wave-l3" x1="0" y1="280" x2="360" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#40E0D0" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#63D7E8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#87CEEB" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Outer flowing ribbon */}
        <path
          fill="url(#mirori-wave-l1)"
          d="M0 0
             C 40 60, 90 100, 130 150
             C 190 230, 210 300, 250 360
             C 290 420, 340 450, 400 470
             C 450 480, 490 460, 520 430
             L 520 480 L 0 480 Z
             M0 0
             C 60 40, 120 80, 160 130
             C 220 210, 240 270, 270 320
             C 310 380, 360 410, 420 430
             L 0 0 Z"
        />
        <path
          fill="url(#mirori-wave-l1)"
          d="M0 20
             C 80 80, 140 140, 180 200
             C 240 290, 270 350, 320 400
             C 370 450, 430 470, 500 455
             C 460 420, 400 390, 360 340
             C 300 270, 270 210, 220 150
             C 160 80, 90 40, 0 20 Z"
        />
        <path
          fill="url(#mirori-wave-l2)"
          d="M0 70
             C 70 110, 120 160, 160 210
             C 210 280, 240 330, 280 375
             C 320 420, 380 445, 450 440
             C 400 400, 350 370, 310 320
             C 260 255, 230 200, 180 150
             C 120 90, 60 60, 0 70 Z"
        />
        <path
          fill="url(#mirori-wave-l3)"
          d="M0 140
             C 55 160, 100 200, 135 245
             C 175 300, 200 345, 235 385
             C 265 420, 310 440, 360 435
             C 320 400, 285 365, 255 320
             C 215 260, 185 210, 140 170
             C 90 125, 40 130, 0 140 Z"
        />
      </svg>

      {/* Right sky → neon ribbons (asymmetric, not mirrored) */}
      <svg
        className="mirori-hero-wave-right absolute top-0 right-0 h-full w-[58%] max-w-[40rem] sm:w-[50%] lg:w-[46%]"
        viewBox="0 0 520 480"
        preserveAspectRatio="xMaxYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mirori-wave-r1" x1="520" y1="240" x2="40" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4665F0" stopOpacity="0.75" />
            <stop offset="35%" stopColor="#4A8FE7" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#59D2FE" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mirori-wave-r2" x1="520" y1="200" x2="80" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4A8FE7" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#59D2FE" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#87CEEB" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mirori-wave-r3" x1="520" y1="300" x2="120" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#75D3EA" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#87CEEB" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#59D2FE" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          fill="url(#mirori-wave-r1)"
          d="M520 15
             C 440 70, 385 130, 345 190
             C 285 280, 255 340, 205 395
             C 155 450, 95 470, 20 455
             C 70 415, 130 385, 175 335
             C 235 265, 265 205, 315 145
             C 375 70, 445 35, 520 15 Z"
        />
        <path
          fill="url(#mirori-wave-r2)"
          d="M520 65
             C 450 105, 400 155, 360 205
             C 305 280, 275 335, 230 380
             C 185 425, 125 445, 55 435
             C 105 395, 155 365, 200 315
             C 255 250, 285 195, 335 145
             C 395 80, 460 55, 520 65 Z"
        />
        <path
          fill="url(#mirori-wave-r3)"
          d="M520 130
             C 465 150, 420 190, 385 235
             C 340 295, 315 340, 280 380
             C 245 420, 195 440, 140 430
             C 185 395, 225 360, 255 315
             C 295 255, 325 205, 375 165
             C 430 115, 480 120, 520 130 Z"
        />
      </svg>
    </div>
  );
}
