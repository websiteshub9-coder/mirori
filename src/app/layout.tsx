import type { Metadata } from "next";
import { Caveat, Cormorant_Garamond, Manrope } from "next/font/google";

import { buildPageMetadata } from "@/lib/seo/metadata";

import "./globals.css";

const miroriSans = Manrope({
  variable: "--font-mirori-sans",
  subsets: ["latin"],
  display: "swap",
});

const miroriSerif = Cormorant_Garamond({
  variable: "--font-mirori-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const miroriScript = Caveat({
  variable: "--font-mirori-script",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Mirori",
    description:
      "Mirori — UK event experiences, photo booth hire, photography, video and event equipment.",
    path: "/",
  }),
  // The token from Google Search Console, "HTML tag" method. Public, not a secret.
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-GB"
      className={`${miroriSans.variable} ${miroriSerif.variable} ${miroriScript.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-soft-white text-navy-text">
        <noscript>
          <style>{`.mirori-reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
