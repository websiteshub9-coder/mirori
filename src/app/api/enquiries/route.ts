import type { NextRequest } from "next/server";

import { handleEnquiryRequest } from "@/lib/enquiries/handle-enquiry-request";

/**
 * Website enquiry endpoint.
 * Validates input, checks the honeypot and Turnstile, delivers email (+ optional webhook).
 */
export async function POST(request: NextRequest) {
  return handleEnquiryRequest(request, {
    requireTurnstile: true,
    cooldown: { prefix: "enquiry:web", limit: 1, windowMs: 30_000 },
    defaultSource: "website",
  });
}
