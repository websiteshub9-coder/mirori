import { describe, expect, it } from "vitest";

import { enquirySchema } from "@/lib/validation/enquiry";

const validBase = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "Looking for a 360 booth for a wedding in London.",
};

describe("enquirySchema", () => {
  it("accepts a valid enquiry", () => {
    const parsed = enquirySchema.safeParse(validBase);
    expect(parsed.success).toBe(true);
  });

  it("rejects short messages", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      message: "Hi",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      email: "not-an-email",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects unknown service slugs", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      serviceInterest: "custom-hacked-service",
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts canonical service slugs", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      serviceInterest: "360-photo-booth-hire",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects oversized messages", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      message: "x".repeat(5001),
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects invalid event dates", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      eventDate: "15/08/2026",
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts ISO event dates and guest counts", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      eventDate: "2026-08-15",
      guestCount: "120",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.guestCount).toBe(120);
    }
  });

  it("rejects unreasonable guest counts", () => {
    const parsed = enquirySchema.safeParse({
      ...validBase,
      guestCount: "0",
    });
    expect(parsed.success).toBe(false);
  });
});
