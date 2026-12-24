import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Secure draft-mode deactivation.
 */
export async function GET(request: NextRequest) {
  const draft = await draftMode();
  draft.disable();

  const redirectTo = request.nextUrl.searchParams.get("redirect") || "/";
  // Same site only: "//example.com" and "/\\example.com" would leave it.
  const safePath = /^\/(?![/\\])/.test(redirectTo) ? redirectTo : "/";
  return NextResponse.redirect(new URL(safePath, request.nextUrl.origin));
}
