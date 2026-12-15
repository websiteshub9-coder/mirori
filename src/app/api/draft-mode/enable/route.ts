import { createClient } from "next-sanity";

import {
  apiVersion,
  dataset,
  getSanityReadToken,
  isSanityConfigured,
  projectId,
} from "@/sanity/env";

/**
 * Presentation / preview draft-mode activation.
 * Uses next-sanity `defineEnableDraftMode` when Sanity + read token are configured.
 */
export async function GET(request: Request) {
  if (!isSanityConfigured()) {
    return Response.json(
      {
        ok: false,
        error: {
          code: "sanity_not_configured",
          message: "Sanity project credentials are not configured.",
        },
      },
      { status: 503 },
    );
  }

  const token = getSanityReadToken();
  if (!token) {
    return Response.json(
      {
        ok: false,
        error: {
          code: "missing_read_token",
          message: "SANITY_API_READ_TOKEN is required to enable draft mode.",
        },
      },
      { status: 503 },
    );
  }

  const { defineEnableDraftMode } = await import("next-sanity/draft-mode");
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    token,
    perspective: "previewDrafts",
  });

  const { GET: enableDraftMode } = defineEnableDraftMode({ client });
  return enableDraftMode(request);
}
