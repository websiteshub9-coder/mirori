import Link from "next/link";

import { cn } from "@/lib/utils/cn";
import type { CtaContent } from "@/types/content";

const styles = {
  primary:
    "bg-cta-gradient text-white shadow-[0_12px_28px_rgba(70,101,240,0.28)] transition-[filter,box-shadow,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease)] hover:brightness-105 hover:shadow-[0_16px_32px_rgba(70,101,240,0.34)] focus-visible:outline-neon",
  secondary:
    "border border-white/50 bg-transparent text-white transition-[border-color,background-color] duration-[var(--motion-fast)] hover:border-white hover:bg-white/10 focus-visible:outline-white",
  text: "bg-transparent px-0 text-neon underline-offset-4 transition-colors duration-[var(--motion-fast)] hover:underline focus-visible:outline-neon",
} as const;

type ButtonLinkProps = {
  cta: CtaContent;
  className?: string;
  tone?: "onDark" | "onLight";
  onClick?: () => void;
};

export function ButtonLink({
  cta,
  className,
  tone = "onDark",
  onClick,
}: ButtonLinkProps) {
  const style = cta.style ?? "primary";
  const secondaryOnLight =
    style === "secondary" && tone === "onLight"
      ? "border-navy-text/15 text-navy-text hover:border-neon hover:text-neon"
      : null;
  const textOnLight =
    style === "text" && tone === "onLight" ? "text-neon" : null;
  const primaryOnLight =
    style === "primary" && tone === "onLight" ? "text-white" : null;

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
    styles[style],
    secondaryOnLight,
    textOnLight,
    primaryOnLight,
    className,
  );

  const label =
    style === "primary" && !cta.label.includes("→") ? `${cta.label} →` : cta.label;

  if (cta.href.startsWith("http") || cta.openInNewTab) {
    return (
      <a
        href={cta.href}
        className={classes}
        target={cta.openInNewTab ? "_blank" : undefined}
        rel={cta.openInNewTab ? "noopener noreferrer" : undefined}
        onClick={onClick}
      >
        {label}
      </a>
    );
  }

  return (
    <Link href={cta.href} className={classes} onClick={onClick}>
      {label}
    </Link>
  );
}
