import { expect, it } from "vitest";

import { getEmailConfigProblems, getEnquiryFromEmail, getEnquiryToEmail, sendEmail } from "@/lib/email";
import { buildEnquiryNotificationEmail } from "@/lib/email/templates";
import { enquirySchema } from "@/lib/validation/enquiry";

/**
 * Sends ONE real, clearly labelled test email to ENQUIRY_TO_EMAIL through Resend.
 * Run by hand with `pnpm email:test`. It is not part of `pnpm test`.
 * Prints the Resend message ID and never prints a key or an address.
 */
it("Resend accepts one labelled test enquiry", async () => {
  expect(getEmailConfigProblems()).toEqual([]);

  const email = buildEnquiryNotificationEmail({
    reference: "TEST-NOT-A-CUSTOMER",
    receivedAt: new Date().toISOString(),
    enquiry: enquirySchema.parse({
      name: "TEST ONLY (website check)",
      email: "test@example.com",
      serviceInterest: "360-photo-booth-hire",
      eventLocation: "TEST",
      guestCount: 1,
      message: "This is a test of the Mirori website enquiry email. No customer sent it. Please ignore.",
    }),
  });

  const result = await sendEmail({
    ...email,
    to: getEnquiryToEmail()!,
    from: getEnquiryFromEmail()!,
    subject: `[TEST] ${email.subject}`,
  });

  if (!result.sent) throw new Error(`Resend did not accept the email: ${result.reason}`);
  console.log(`Accepted by Resend. Message ID: ${result.providerId}`);
  console.log("Accepted is not delivered: check the inbox or the Resend dashboard.");
});
