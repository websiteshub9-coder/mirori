import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-[var(--width-narrow)] flex-col items-start justify-center gap-6 px-6 py-24">
      <p className="font-script text-2xl text-gold-600">Mirori</p>
      <h1 className="font-serif text-4xl text-navy-900">Page not found</h1>
      <p className="text-muted">
        This page is not part of the current foundation build, or the URL may change during
        migration planning.
      </p>
      <Link
        href="/"
        className="rounded-md bg-gold-500 px-5 py-2.5 text-sm font-medium text-navy-950 transition hover:bg-gold-400"
      >
        Back to foundation home
      </Link>
    </main>
  );
}
