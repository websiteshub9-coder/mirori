import { afterEach, describe, expect, it, vi } from "vitest";

import { buildFaqPageJsonLd } from "@/features/faq/lib/faq-json-ld";
import { buildBlogPostingJsonLd } from "@/features/blog/lib/blog-json-ld";
import { CANONICAL_LOCATION_SLUGS } from "@/features/locations/lib/location-slugs";
import { isCanonicalServiceSlug } from "@/features/services/lib/service-slugs";
import type { BlogPostDetailContent, FaqContent } from "@/types/content";

describe("content page helpers", () => {
  it("recognises canonical location slugs", () => {
    expect(CANONICAL_LOCATION_SLUGS).toEqual(["london", "manchester", "uk-wide"]);
  });

  it("builds FAQPage JSON-LD only from provided Q&A", () => {
    const faqs: FaqContent[] = [
      {
        _id: "1",
        question: "How do I enquire?",
        answerPlain: "Use the contact form.",
      },
    ];
    const jsonLd = buildFaqPageJsonLd(faqs);
    expect(jsonLd).toBeTruthy();
    expect(jsonLd?.["@type"]).toBe("FAQPage");
    expect(Array.isArray(jsonLd?.mainEntity)).toBe(true);
    expect((jsonLd?.mainEntity as unknown[]).length).toBe(1);
  });

  it("builds BlogPosting JSON-LD without inventing author or dates", () => {
    const post: BlogPostDetailContent = {
      _id: "1",
      title: "Fixture article",
      slug: "fixture-article",
      excerpt: "Illustrative excerpt",
    };
    const jsonLd = buildBlogPostingJsonLd(post);
    expect(jsonLd).toBeTruthy();
    expect(jsonLd?.["@type"]).toBe("BlogPosting");
    expect(jsonLd?.author).toBeUndefined();
    expect(jsonLd?.datePublished).toBeUndefined();
  });

  it("validates contact service query allowlist", () => {
    expect(isCanonicalServiceSlug("360-photo-booth-hire")).toBe(true);
    expect(isCanonicalServiceSlug("not-a-service")).toBe(false);
  });
});

describe("phase 2F/3 fixtures", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("provides about, reviews, faq, blog, locations and legal fixtures without fake claims", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");

    expect(fixtures.shouldUseDevFixtures()).toBe(true);
    expect(fixtures.devAboutPageFixture.heading).toBeTruthy();
    expect(fixtures.devAboutPageFixture.teamMembers ?? []).toEqual([]);
    expect(fixtures.devReviewsPageFixture.heading).toBeTruthy();
    expect(fixtures.devFaqPageFixture.heading).toBeTruthy();
    expect(fixtures.devBlogPostsFixture.length).toBeGreaterThan(0);
    expect(fixtures.devLocationPagesFixture.map((l) => l.slug).sort()).toEqual([
      "london",
      "manchester",
      "uk-wide",
    ]);
    expect(fixtures.getDevLegalBySlug("privacy-policy")?.pageType).toBe("privacy");
    expect(fixtures.getDevLegalBySlug("cookie-policy")?.pageType).toBe("cookies");
  });

  it("never enables fixtures in production from MIRORI_USE_DEV_FIXTURES alone", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });
});
