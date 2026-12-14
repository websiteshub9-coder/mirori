"use client";

import { useEffect, useState } from "react";

type Props = {
  text?: string | null;
  brand?: string;
};

/**
 * Copyright line with a client-hydrated year.
 * Avoids Next.js prerender blocking on `new Date()`.
 */
export function FooterCopyright({ text, brand = "MIRORI" }: Props) {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setYear(new Date().getFullYear());
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const copyright = text?.trim();

  let label: string;
  if (copyright && /©\s*\d{4}/.test(copyright)) {
    label = copyright.replace(/©\s*\d{4}/, `© ${year}`);
  } else if (copyright?.includes("©")) {
    label = copyright;
  } else if (copyright) {
    label = `© ${year} ${copyright}`;
  } else {
    label = `© ${year} ${brand}. All rights reserved.`;
  }

  return <p suppressHydrationWarning>{label}</p>;
}
