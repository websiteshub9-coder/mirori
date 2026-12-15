import Image from "next/image";

/**
 * Layered photography-studio composition for the brand intro.
 * Decorative imagery uses local demonstration assets — replace with
 * Mirori-approved portfolio photography when available.
 *
 * Side equipment only appears from the `xl` breakpoint upward and stays
 * in the outer margins so the centred headline never collides with props.
 */
export function BrandIntroStudio() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#f7fbff_0%,#eef6fc_48%,#f8fafc_100%)]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.95),transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_70%,rgba(64,224,208,0.08),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_55%,rgba(255,214,160,0.14),transparent_40%)]" />

      <div className="mirori-studio-halo absolute top-[40%] left-1/2 h-[min(48vw,26rem)] w-[min(48vw,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(230,244,255,0.55)_42%,transparent_72%)]" />
      <div className="mirori-studio-ring absolute top-[40%] left-1/2 hidden h-[min(44vw,24rem)] w-[min(44vw,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 shadow-[0_0_40px_rgba(255,255,255,0.35)] xl:block" />

      {/* Left booth — xl+ only, outer margin */}
      <div className="mirori-studio-float-slow absolute bottom-[5%] left-0 hidden w-[13.5rem] xl:block 2xl:left-[2%] 2xl:w-[15rem]">
        <div className="relative aspect-[3/4] w-full">
          <Image
            src="/images/fixtures/services/ai.jpg"
            alt=""
            fill
            sizes="240px"
            className="rounded-[1.1rem] object-cover object-center opacity-95 shadow-[0_24px_60px_rgba(16,38,75,0.18)]"
            priority={false}
          />
          <div className="absolute inset-0 rounded-[1.1rem] bg-gradient-to-t from-navy-950/25 via-transparent to-white/10" />
        </div>

        <div className="mirori-studio-float absolute -right-2 bottom-0 w-[44%] max-w-[5.75rem] -rotate-6">
          <div className="relative aspect-[3/4] overflow-hidden rounded-[0.4rem] border-[0.28rem] border-white bg-white shadow-[0_16px_36px_rgba(16,38,75,0.2)]">
            <Image
              src="/images/fixtures/hero/main.jpg"
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
        </div>

        <CameraProp className="mirori-studio-float absolute -bottom-1 left-[8%] w-[36%] max-w-[5rem]" />
        <FloralSprig className="absolute bottom-[14%] left-0 w-8 opacity-80" />
      </div>

      {/* Right spotlight stack — xl+ only */}
      <div className="mirori-studio-float absolute right-0 bottom-[8%] hidden w-[12.5rem] xl:block 2xl:right-[2%] 2xl:w-[14rem]">
        <SpotlightProp className="absolute -top-5 right-[4%] w-[50%] max-w-[7.5rem]" />
        <div className="relative ml-auto mt-8 w-[70%] rotate-3">
          <div className="relative aspect-square overflow-hidden rounded-[0.5rem] border-[0.32rem] border-white bg-white shadow-[0_22px_50px_rgba(16,38,75,0.22)]">
            <Image
              src="/images/fixtures/services/wedding.jpg"
              alt=""
              fill
              sizes="180px"
              className="object-cover"
            />
          </div>
        </div>
        <div className="mirori-studio-glow absolute top-[8%] right-[12%] h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(255,196,120,0.55),transparent_70%)] blur-md" />
      </div>

      {/* Compact mobile props — below copy */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/90 to-transparent xl:hidden" />
      <div className="absolute bottom-2 left-3 w-12 opacity-90 xl:hidden">
        <div className="relative aspect-[3/4] overflow-hidden rounded-md border-2 border-white shadow-md">
          <Image
            src="/images/fixtures/services/ai.jpg"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      </div>
      <div className="absolute right-3 bottom-2 w-12 rotate-3 opacity-90 xl:hidden">
        <div className="relative aspect-square overflow-hidden rounded-md border-2 border-white shadow-md">
          <Image
            src="/images/fixtures/services/wedding.jpg"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}

function CameraProp({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="18" y="28" width="70" height="48" rx="8" fill="#1a2333" />
      <rect x="34" y="18" width="28" height="14" rx="3" fill="#243047" />
      <circle cx="53" cy="52" r="16" fill="#0f1724" stroke="#40E0D0" strokeWidth="2" />
      <circle cx="53" cy="52" r="9" fill="#334155" />
      <circle cx="53" cy="52" r="3.5" fill="#94a3b8" />
      <rect x="78" y="40" width="22" height="14" rx="3" fill="#111827" />
      <circle cx="28" cy="38" r="2.5" fill="#fbbf24" />
    </svg>
  );
}

function SpotlightProp({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 140 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M68 170 L72 92 L78 92 L82 170 Z" fill="#1f2937" />
      <circle cx="75" cy="172" r="8" fill="#111827" />
      <rect x="48" y="48" width="54" height="36" rx="8" fill="#0f172a" transform="rotate(-18 75 66)" />
      <path
        d="M40 58 L10 18 L130 18 L100 58 Z"
        fill="url(#mirori-spot-beam)"
        opacity="0.55"
      />
      <defs>
        <linearGradient id="mirori-spot-beam" x1="70" y1="18" x2="70" y2="58">
          <stop offset="0%" stopColor="#FFE7B8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFE7B8" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function FloralSprig({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 48" fill="none" aria-hidden>
      <path d="M20 46 C18 34, 14 24, 20 8" stroke="#94a3b8" strokeWidth="1.2" />
      <circle cx="14" cy="16" r="3.2" fill="#f8fafc" stroke="#cbd5e1" />
      <circle cx="24" cy="12" r="2.6" fill="#f8fafc" stroke="#cbd5e1" />
      <circle cx="22" cy="22" r="2.8" fill="#f8fafc" stroke="#cbd5e1" />
      <circle cx="12" cy="26" r="2.2" fill="#f8fafc" stroke="#cbd5e1" />
    </svg>
  );
}
