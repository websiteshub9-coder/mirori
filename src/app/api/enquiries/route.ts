import type { NextRequest } from "next/server";

import { handleEnquiryRequest } from "@/lib/enquiries/handle-enquiry-request";

/**
 * Website enquiry endpoint.
 * Validates input, applies Turnstile + rate limits, delivers email (+ optional webhook).
 */
export async function POST(request: NextRequest) {
  return handleEnquiryRequest(request, {
    requireTurnstile: true,
    rateLimitPrefix: "enquiry:web",
    defaultSource: "website",
    rateLimit: 8,
    rateWindowMs: 15 * 60 * 1000,
  });
}
