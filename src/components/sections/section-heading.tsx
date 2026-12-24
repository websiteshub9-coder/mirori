import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/utils/cn";
import type { CtaContent } from "@/types/content";

type SectionHeadingProps = {
  eyebrow?: string | null;
  heading?: string | null;
  description?: string | null;
  cta?: CtaContent | null;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  heading,
  description,
  cta,
  tone = "light",
  align = "left",
  className,
}: SectionHeadingProps) {
  if (!heading && !description && !eyebrow) return null;

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      <div className="max-w-3xl">
        {eyebrow ? (
          <p
            className={cn(
              "text-xs font-semibold tracking-[0.22em] uppercase",
              tone === "dark" ? "text-turquoise" : "text-neon-deep",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        {heading ? (
          <h2
            className={cn(
              "mt-2 font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl",
              tone === "dark" ? "text-white" : "text-navy-900",
            )}
          >
            {heading}
          </h2>
        ) : null}
        {description ? (
          <p
            className={cn(
              "mt-4 max-w-2xl text-base leading-relaxed sm:text-lg",
              tone === "dark" ? "text-white/75" : "text-muted",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {cta ? (
        <ButtonLink cta={cta} tone={tone === "dark" ? "onDark" : "onLight"} />
      ) : null}
    </div>
  );
}
