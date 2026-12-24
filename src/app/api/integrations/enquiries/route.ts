import type { NextRequest } from "next/server";

import { jsonError } from "@/lib/api/responses";
import { handleEnquiryRequest } from "@/lib/enquiries/handle-enquiry-request";
import {
  authenticateIntegrationRequest,
  isIntegrationApiKeyConfigured,
} from "@/lib/security/integration-key";
import { getPersistentRateLimiter } from "@/lib/security/persistent-rate-limit";

const LIMIT = { key: "enquiry:api", limit: 30, windowSeconds: 15 * 60 };

/**
 * Enquiries from approved systems, server to server.
 * Requires Authorization: Bearer <MIRORI_INTEGRATION_API_KEY>
 */
export async function POST(request: NextRequest) {
  if (!isIntegrationApiKeyConfigured()) {
    return jsonError(503, "integration_not_configured", "External enquiry API is not configured.");
  }

  if (!authenticateIntegrationRequest(request.headers.get("authorization"))) {
    return jsonError(401, "unauthorized", "Valid API key required.", {
      headers: { "WWW-Authenticate": "Bearer" },
    });
  }

  // Browsers always send Origin here. A key used in a web page is visible to every visitor.
  if (request.headers.has("origin")) {
    return jsonError(403, "browser_not_allowed", "Call this endpoint from a server only.");
  }

  const limiter = getPersistentRateLimiter();
  if (limiter) {
    const result = await limiter.consume(LIMIT);
    if (result.status === "limited") {
      return jsonError(429, "rate_limited", "Too many enquiries. Please try again later.", {
        headers: { "Retry-After": String(result.retryAfterSeconds) },
      });
    }
    if (result.status === "unavailable") {
      console.error("[integration] the rate limiter did not answer");
      return jsonError(503, "rate_limit_unavailable", "Please try again later.");
    }
  } else if (process.env.NODE_ENV === "production") {
    console.error("[integration] refused: no shared rate limiter is configured");
    return jsonError(503, "rate_limit_not_configured", "External enquiry API is not configured.");
  }

  return handleEnquiryRequest(request, {
    requireTurnstile: false,
    cooldown: { prefix: "enquiry:api", limit: 30, windowMs: 15 * 60 * 1000 },
    defaultSource: "api",
  });
}
