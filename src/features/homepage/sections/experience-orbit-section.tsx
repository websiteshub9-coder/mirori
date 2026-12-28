import Link from "next/link";
import type { CSSProperties } from "react";
import { stegaClean } from "next-sanity";

import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { cn } from "@/lib/utils/cn";
import type {
  HomepageSectionContent,
  OrbitAnimationPreset,
  OrbitNodeContent,
  OrbitRing,
} from "@/types/content";

type Props = {
  section: HomepageSectionContent;
};

const PRESET_DURATIONS: Record<
  OrbitAnimationPreset,
  Record<OrbitRing, string>
> = {
  calm: { inner: "40s", middle: "52s", outer: "64s" },
  standard: { inner: "34s", middle: "44s", outer: "56s" },
  lively: { inner: "26s", middle: "36s", outer: "48s" },
};

/**
 * Distance from centre to pill centre.
 * Must be absolute lengths — percentage translateX is relative to the node itself
 * (which has zero size), so % radii collapse every node onto the centre.
 */
const RING_RADIUS: Record<OrbitRing, string> = {
  inner: "clamp(5.75rem, 16vw, 9.25rem)",
  middle: "clamp(7.5rem, 21vw, 12rem)",
  outer: "clamp(9.25rem, 26vw, 14.75rem)",
};

/** Stagger so rings never share the same starting positions. */
const RING_PHASE: Record<OrbitRing, number> = {
  inner: 12,
  middle: 0,
  outer: 22,
};

export function ExperienceOrbitSectionView({ section }: Props) {
  const nodes = (section.nodes ?? [])
    .filter((node) => node.enabled !== false && node.label?.trim())
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  if (nodes.length === 0) return null;

  const eyebrow = section.eyebrow?.trim() || "THE MIRORI EXPERIENCE";
  const heading = section.heading?.trim() || "Everything for an extraordinary event.";
  const description =
    section.description?.trim() ||
    "From unforgettable photo booth experiences to beautiful event photography and bespoke equipment, we bring every detail together.";
  const centreLabel = section.centreLabel?.trim() || "MIRORI";
  const preset = (section.animationPreset ?? "standard") as OrbitAnimationPreset;
  const durations = PRESET_DURATIONS[preset] ?? PRESET_DURATIONS.standard;

  const byRing: Record<OrbitRing, OrbitNodeContent[]> = {
    inner: [],
    middle: [],
    outer: [],
  };

  for (const node of nodes) {
    const ring = (node.orbit ?? "middle") as OrbitRing;
    byRing[ring in byRing ? ring : "middle"].push(node);
  }

  const placed = (Object.keys(byRing) as OrbitRing[]).flatMap((ring) => {
    const ringNodes = byRing[ring];
    if (ringNodes.length === 0) return [];
    const step = 360 / ringNodes.length;
    return ringNodes.map((node, index) => ({
      node,
      ring,
      startAngle: RING_PHASE[ring] + step * index,
      duration: durations[ring],
      direction: (ring === "middle" ? "ccw" : "cw") as "cw" | "ccw",
    }));
  });

  const cta =
    section.cta ??
    ({
      label: "Explore our experiences",
      href: proposedRoutes.experiences.photoBooth360,
      style: "primary" as const,
    } satisfies NonNullable<HomepageSectionContent["cta"]>);

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      {/* Atmospheric background — light aqua, soft radial glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(48% 52% at 72% 50%, rgba(64,224,208,0.16), transparent 70%)",
            "radial-gradient(42% 48% at 78% 46%, rgba(89,210,254,0.1), transparent 72%)",
            "radial-gradient(36% 40% at 18% 28%, rgba(74,143,231,0.07), transparent 68%)",
            "linear-gradient(180deg, #fafcfe 0%, #ffffff 45%, #f0f9fc 100%)",
          ].join(", "),
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(70,101,240,0.09) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 70% 65% at 72% 50%, black 20%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-12 px-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10 lg:px-10 xl:gap-14">
        <Reveal className="max-w-xl lg:max-w-md xl:max-w-lg">
          <p className="flex items-center gap-3 font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise-deep uppercase">
            <span aria-hidden className="inline-block h-px w-8 bg-gradient-to-r from-turquoise to-vivid-sky" />
            {eyebrow}
          </p>
          <h2 className="mt-5 font-heading text-4xl leading-[1.12] font-medium text-navy-text sm:text-5xl lg:text-[3.15rem]">
            {heading}
          </h2>
          <p className="mt-5 max-w-prose font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
            {description}
          </p>
          {cta?.label && cta.href ? (
            <div className="mt-8">
              <ButtonLink
                cta={{
                  ...cta,
                  style: cta.style === "text" ? "primary" : (cta.style ?? "primary"),
                }}
                tone="onLight"
                className="mirori-velvet-cta px-6 py-3.5 text-sm shadow-[0_14px_32px_rgba(70,101,240,0.28)]"
              />
            </div>
          ) : null}
        </Reveal>

        <Reveal delayMs={120} className="mirori-orbit-stage mx-auto w-full max-w-[24rem] sm:max-w-[30rem] lg:max-w-[36rem]">
          {/* Extra padding so outer pills are not clipped */}
          <div className="relative mx-auto aspect-square w-full p-[12%] sm:p-[11%]">
            <div className="relative h-full w-full">
              {/* Soft centre glow behind rings */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(64,224,208,0.22)_0%,rgba(89,210,254,0.08)_45%,transparent_70%)]"
              />

              {/* Static orbital paths — fine dashed rings */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-[16%] rounded-full border border-dashed border-cerulean/45"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-[6%] rounded-full border border-dashed border-chefchaouen/32"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-[-4%] rounded-full border border-dashed border-neon/24"
              />

              {/* Centre medallion — stationary visual anchor */}
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div
                  className={cn(
                    "pointer-events-auto relative flex h-[36%] w-[36%] min-h-[5.75rem] min-w-[5.75rem] items-center justify-center rounded-full",
                    "bg-gradient-to-b from-white to-pale-blue/80",
                    "shadow-[0_12px_36px_rgba(16,38,75,0.12),0_0_0_1px_rgba(64,224,208,0.28),0_0_40px_rgba(89,210,254,0.18)]",
                    "transition-[box-shadow,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease)]",
                    "sm:min-h-[6.75rem] sm:min-w-[6.75rem]",
                    "hover:scale-[1.02] hover:shadow-[0_16px_44px_rgba(16,38,75,0.14),0_0_0_1px_rgba(64,224,208,0.4),0_0_48px_rgba(70,101,240,0.16)]",
                  )}
                >
                  <div
                    aria-hidden
                    className="absolute inset-[-10%] rounded-full bg-gradient-to-br from-turquoise/25 via-transparent to-neon/15 opacity-80"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-[3%] rounded-full border border-white/80"
                  />
                  <div className="relative flex flex-col items-center px-2 text-center">
                    <span className="font-sans text-[0.72rem] font-semibold tracking-[0.28em] text-navy-text uppercase sm:text-sm sm:tracking-[0.32em]">
                      {centreLabel}
                    </span>
                    <span className="mt-1 hidden font-sans text-[0.55rem] tracking-[0.16em] text-secondary-text uppercase sm:block">
                      Event experiences
                    </span>
                  </div>
                </div>
              </div>

              {/* Orbiting nodes — each animates independently so labels stay upright */}
              <div className="absolute inset-0 z-20">
                {placed.map(({ node, ring, startAngle, duration, direction }, index) => (
                  <OrbitNode
                    key={node._key ?? `${ring}-${node.label}-${index}`}
                    node={node}
                    ring={ring}
                    startAngle={startAngle}
                    duration={duration}
                    direction={direction}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function OrbitNode({
  node,
  ring,
  startAngle,
  duration,
  direction,
}: {
  node: OrbitNodeContent;
  ring: OrbitRing;
  startAngle: number;
  duration: string;
  direction: "cw" | "ccw";
}) {
  const href = resolveOrbitHref(node);
  const spinClass =
    direction === "cw" ? "mirori-orbit-node-cw" : "mirori-orbit-node-ccw";

  return (
    <div
      className={cn("pointer-events-none absolute top-1/2 left-1/2", spinClass)}
      style={
        {
          ["--orbit-radius"]: RING_RADIUS[ring],
          ["--orbit-start"]: `${startAngle}deg`,
          ["--orbit-duration"]: duration,
        } as CSSProperties
      }
    >
      {/* Nested hover layer — avoids fighting the orbit transform */}
      <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2">
        <Link
          href={href}
          className={cn(
            "pointer-events-auto group flex items-center gap-2 rounded-full whitespace-nowrap",
            "border border-subtle-border/90 bg-white/95 px-2.5 py-1.5",
            "shadow-[0_8px_22px_rgba(16,38,75,0.08)]",
            "transition-[transform,box-shadow,border-color] duration-[var(--motion-fast)] ease-[var(--motion-ease)]",
            "hover:-translate-y-1 hover:border-turquoise/55 hover:shadow-[0_14px_28px_rgba(70,101,240,0.14)]",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
            "sm:gap-2.5 sm:px-3.5 sm:py-2",
          )}
        >
          <span
            className={cn(
              "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
              "bg-pale-blue text-turquoise ring-1 ring-turquoise/25",
              "transition-[background-color,color,box-shadow] duration-[var(--motion-fast)]",
              "group-hover:bg-turquoise/15 group-hover:text-neon group-hover:ring-neon/30",
              "sm:h-7 sm:w-7",
            )}
          >
            <OrbitIcon iconKey={node.iconKey} />
          </span>
          {/* Long names wrap inside the pill instead of running off the ring. */}
          <span className="w-max max-w-[7.5rem] font-sans text-[0.7rem] leading-tight font-semibold whitespace-normal text-navy-text sm:max-w-[10rem] sm:text-xs">
            {node.label}
          </span>
        </Link>
      </div>
    </div>
  );
}

function resolveOrbitHref(node: OrbitNodeContent): string {
  if (node.service?.slug) {
    return servicePathFromSlug(node.service.slug);
  }
  if (node.href?.trim()) {
    return node.href.trim();
  }
  return proposedRoutes.contact;
}

function OrbitIcon({ iconKey }: { iconKey?: string | null }) {
  const key = stegaClean(iconKey)?.trim().toLowerCase() || "sparkle";
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 sm:h-4 sm:w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {key === "spin" ? (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.1 6.1l1.6 1.6M16.3 16.3l1.6 1.6M17.9 6.1l-1.6 1.6M7.7 16.3l-1.6 1.6" />
        </>
      ) : key === "sparkle" ? (
        <path d="M12 3.5l1.4 5.1L18.5 10l-5.1 1.4L12 16.5l-1.4-5.1L5.5 10l5.1-1.4L12 3.5zM18 15.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" />
      ) : key === "camera" ? (
        <>
          <path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z" />
          <circle cx="12" cy="13" r="3" />
        </>
      ) : key === "wedding" ? (
        <>
          <path d="M12 20s-6-4.2-6-8.2A3.8 3.8 0 0 1 12 9.2a3.8 3.8 0 0 1 6 2.6c0 4-6 8.2-6 8.2z" />
          <path d="M9.2 8.2C8 6.8 8 5 9.4 4.2" />
        </>
      ) : key === "lighting" ? (
        <>
          <path d="M9 3.5h6v3.2l1.6 2.4v4.4H7.4V9.1L9 6.7z" />
          <path d="M10 13.5v7M14 13.5v7M8.5 20.5h7" />
        </>
      ) : key === "booth" ? (
        <>
          <rect x="7" y="4" width="10" height="16" rx="2" />
          <path d="M10 8h4M10 12h4" />
        </>
      ) : key === "party" ? (
        <>
          <path d="M7 18.5l3.2-9.5 3 4.2 2.2-5.7L17 18.5" />
          <path d="M5.5 18.5h13" />
        </>
      ) : key === "calendar" ? (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </>
      ) : key === "accessories" || key === "supplies" ? (
        <>
          <path d="M7 8.5h10l-1.2 10.2H8.2z" />
          <path d="M9.2 8.5V6.8a2.8 2.8 0 0 1 5.6 0v1.7" />
        </>
      ) : key === "team" || key === "users" ? (
        <>
          <circle cx="9" cy="9" r="2.4" />
          <circle cx="16" cy="10" r="2" />
          <path d="M4.5 18c.8-2.4 2.7-3.5 4.5-3.5S13 15.6 13.8 18" />
          <path d="M14 14.8c1.4-.3 2.9.2 3.8 1.7" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <path d="M12 8.5v7M8.5 12h7" />
        </>
      )}
    </svg>
  );
}
