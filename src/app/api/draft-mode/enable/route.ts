import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { getSiteUrl } from "@/config/site";
import { getSanityReadToken, isSanityConfigured } from "@/sanity/env";

/**
 * Secure draft-mode activation.
 * Presentation / preview integrations call this with a valid Sanity preview secret flow.
 * Until credentials exist, this route refuses to enable draft mode.
 *
 * Pending: wire Sanity Presentation `previewUrl.previewMode.enable` secret validation
 * once the real project + read token are available.
 */
export async function GET(request: NextRequest) {
  if (!isSanityConfigured()) {
    return NextResponse.json(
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
    return NextResponse.json(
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

  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  const provided = request.nextUrl.searchParams.get("secret");
  if (!secret || provided !== secret) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "unauthorized",
          message: "Invalid or missing draft-mode secret.",
        },
      },
      { status: 401 },
    );
  }

  const draft = await draftMode();
  draft.enable();

  const redirectTo = request.nextUrl.searchParams.get("redirect") || "/";
  const safePath = redirectTo.startsWith("/") ? redirectTo : "/";
  return NextResponse.redirect(new URL(safePath, getSiteUrl()));
}
