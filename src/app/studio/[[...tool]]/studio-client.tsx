"use client";

import { NextStudio } from "next-sanity/studio";

import config from "../../../../sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export function StudioClient() {
  if (!isSanityConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 px-6 py-16 font-sans text-slate-900">
        <h1 className="text-2xl font-semibold">Sanity Studio is not connected yet</h1>
        <p>
          Create a Sanity project, then set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and{" "}
          <code>NEXT_PUBLIC_SANITY_DATASET</code> in <code>.env.local</code>. See{" "}
          <code>docs/cms/sanity-architecture.md</code>.
        </p>
      </main>
    );
  }

  return <NextStudio config={config} />;
}
