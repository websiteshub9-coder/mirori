import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { getSiteUrl } from "@/config/site";

/**
 * Secure draft-mode deactivation.
 */
export async function GET(request: NextRequest) {
  const draft = await draftMode();
  draft.disable();

  const redirectTo = request.nextUrl.searchParams.get("redirect") || "/";
  const safePath = redirectTo.startsWith("/") ? redirectTo : "/";
  return NextResponse.redirect(new URL(safePath, getSiteUrl()));
}
