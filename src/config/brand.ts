/**
 * Official brand assets — self-contained SVG wordmarks (no visitor fonts required).
 * Generated from Archivo Black with tightened tracking to match the supplied reference.
 */
export const brandAssets = {
  wordmark: "/brand/mirori-wordmark.svg",
  wordmarkLight: "/brand/mirori-wordmark-light.svg",
} as const;

/**
 * Mirori brand design tokens (source of truth for CSS variables).
 * Palette: turquoise → sky → neon blue, soft white canvas, navy text.
 */
export const brand = {
  colors: {
    turquoise: "#40E0D0",
    aqua: "#52DCE0",
    robin: "#63D7E8",
    cerulean: "#75D3EA",
    sky: "#87CEEB",
    vividSky: "#59D2FE",
    chefchaouen: "#4A8FE7",
    neon: "#4665F0",
    white: "#FFFFFF",
    softWhite: "#FAFCFE",
    paleBlue: "#F0F9FC",
    navyText: "#10264B",
    secondaryText: "#52647D",
    subtleBorder: "#DCE8F2",
    navy: {
      950: "#0A1A33",
      900: "#10264B",
      800: "#1A3560",
      700: "#264675",
    },
    ivory: {
      50: "#FAFCFE",
      100: "#F0F9FC",
      200: "#DCE8F2",
    },
    gold: {
      400: "#63D7E8",
      500: "#40E0D0",
      600: "#4665F0",
      700: "#4665F0",
    },
    ink: "#10264B",
    muted: "#52647D",
  },
  fonts: {
    heading: "var(--font-mirori-heading)",
    serif: "var(--font-mirori-serif)",
    sans: "var(--font-mirori-sans)",
    script: "var(--font-mirori-script)",
  },
  radii: {
    sm: "0.25rem",
    md: "0.5rem",
    lg: "0.75rem",
  },
  shadows: {
    soft: "0 10px 30px rgba(16, 38, 75, 0.08)",
    elevated: "0 18px 44px rgba(16, 38, 75, 0.14)",
  },
  widths: {
    content: "72rem",
    narrow: "42rem",
    wide: "80rem",
  },
} as const;
