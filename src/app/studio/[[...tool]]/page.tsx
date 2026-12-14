import { connection } from "next/server";
import { Suspense } from "react";

import { StudioClient } from "./studio-client";

/**
 * Studio must render per-request (catch-all params + Sanity client UI).
 * `connection()` marks the route dynamic under Cache Components.
 */
async function StudioDynamic() {
  await connection();
  return <StudioClient />;
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="p-8 font-sans text-slate-700">Loading Studio…</div>}>
      <StudioDynamic />
    </Suspense>
  );
}
