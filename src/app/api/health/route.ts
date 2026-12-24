import { jsonOk } from "@/lib/api/responses";
import { isEmailConfigured } from "@/lib/email";
import { getGaMeasurementId, isAnalyticsEnabled } from "@/lib/analytics";
import { isR2Configured } from "@/lib/media/r2-env";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";
import { isIntegrationApiKeyConfigured } from "@/lib/security/integration-key";
import { isTurnstileConfigured } from "@/lib/security/turnstile";
import { isEnquiryWebhookConfigured } from "@/lib/webhooks/dispatch";
import { isContentWebhookConfigured } from "@/lib/webhooks/content-published";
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
      // "off-in-preview": the ID is valid, but this deployment is not the live site yet.
      analytics: isAnalyticsEnabled()
        ? "configured"
        : getGaMeasurementId()
          ? "off-in-preview"
          : "pending",
      enquiryWebhook: isEnquiryWebhookConfigured() ? "configured" : "pending",
      contentWebhook: isContentWebhookConfigured() ? "configured" : "pending",
      integrationApi: isIntegrationApiKeyConfigured() ? "configured" : "pending",
    },
  });
}
