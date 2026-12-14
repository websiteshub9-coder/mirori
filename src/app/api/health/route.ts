import { jsonOk } from "@/lib/api/responses";
import { isEmailConfigured } from "@/lib/email";
import { isAnalyticsEnabled } from "@/lib/analytics";
import { isR2Configured } from "@/lib/media/r2-env";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";
import { isIntegrationApiKeyConfigured } from "@/lib/security/integration-key";
import { isSharedRateLimitConfigured } from "@/lib/security/rate-limit";
import { isTurnstileConfigured } from "@/lib/security/turnstile";
import { isEnquiryWebhookConfigured } from "@/lib/webhooks/dispatch";
import { isSanityConfigured } from "@/sanity/env";
import { shouldUseDevFixtures } from "@/sanity/fixtures/development";

export async function GET() {
  return jsonOk({
    service: "mirori-website",
    status: "ok",
    phase: 4,
    timestamp: new Date().toISOString(),
    previewMode: isMiroriPreviewMode(),
    usingDemonstrationFixtures: shouldUseDevFixtures(),
    integrations: {
      sanity: isSanityConfigured() ? "configured" : "pending",
      r2: isR2Configured() ? "configured" : "pending",
      email: isEmailConfigured() ? "configured" : "pending",
      turnstile: isTurnstileConfigured() ? "configured" : "pending",
      rateLimit: isSharedRateLimitConfigured() ? "configured" : "pending",
      analytics: isAnalyticsEnabled() ? "configured" : "pending",
      enquiryWebhook: isEnquiryWebhookConfigured() ? "configured" : "pending",
      integrationApi: isIntegrationApiKeyConfigured() ? "configured" : "pending",
    },
  });
}
