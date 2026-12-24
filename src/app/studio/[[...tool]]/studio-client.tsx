"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

import { isSanityConfigured } from "@/sanity/env";

import { StudioLoading } from "./studio-loading";

const StudioWorkspace = dynamic(() => import("./studio-workspace"), { ssr: false });

const SLOW_AFTER_MS = 20_000;
const FADE_MS = 240;

function ReloadButton() {
  return (
    <button type="button" onClick={() => window.location.reload()}>
      Try again
    </button>
  );
}

/** Catches a Studio bundle that failed to download, or a crash while starting. */
class StudioBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[mirori] Studio could not start", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <StudioLoading message="The CMS could not open. Your content is safe. Check your internet connection and try again.">
        <ReloadButton />
      </StudioLoading>
    );
  }
}

function StudioShell() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "slow" | "leaving" | "ready">("loading");

  // Studio is usable once it shows any control: its navigation, or the sign-in choices.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let fade: ReturnType<typeof setTimeout> | undefined;
    const slow = setTimeout(
      () => setPhase((current) => (current === "loading" ? "slow" : current)),
      SLOW_AFTER_MS,
    );

    function check() {
      if (!container?.querySelector("button, input, a[href]")) return;
      observer.disconnect();
      clearTimeout(slow);
      setPhase("leaving");
      fade = setTimeout(() => setPhase("ready"), FADE_MS);
    }

    const observer = new MutationObserver(check);
    observer.observe(container, { childList: true, subtree: true });
    check();

    return () => {
      observer.disconnect();
      clearTimeout(slow);
      clearTimeout(fade);
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="h-full">
        <StudioWorkspace />
      </div>
      {phase === "ready" ? null : (
        <StudioLoading
          leaving={phase === "leaving"}
          message={
            phase === "slow"
              ? "This is taking longer than usual. You can keep waiting, or try again."
              : undefined
          }
        >
          {phase === "slow" ? <ReloadButton /> : null}
        </StudioLoading>
      )}
    </>
  );
}

export function StudioClient() {
  if (!isSanityConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 bg-white px-6 py-16 font-sans text-slate-900">
        <h1 className="text-2xl font-semibold">Sanity Studio is not connected yet</h1>
        <p>
          Create a Sanity project, then set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and{" "}
          <code>NEXT_PUBLIC_SANITY_DATASET</code> in <code>.env.local</code>. See{" "}
          <code>docs/cms/sanity-architecture.md</code>.
        </p>
      </main>
    );
  }

  return (
    <StudioBoundary>
      <StudioShell />
    </StudioBoundary>
  );
}
