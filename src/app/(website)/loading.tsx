/**
 * Lightweight route-level loading fallback — no blocking overlay.
 */
export default function WebsiteLoading() {
  return (
    <div
      className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 lg:px-10"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-3 w-28 animate-pulse rounded-full bg-turquoise/25 motion-reduce:animate-none" />
      <div className="mt-6 h-10 w-2/3 max-w-md animate-pulse rounded-lg bg-pale-blue motion-reduce:animate-none" />
      <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-pale-blue/80 motion-reduce:animate-none" />
      <div className="mt-2 h-4 w-5/6 max-w-lg animate-pulse rounded bg-pale-blue/70 motion-reduce:animate-none" />
      <span className="sr-only">Loading page</span>
    </div>
  );
}