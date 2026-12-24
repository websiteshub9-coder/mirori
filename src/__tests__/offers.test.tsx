import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OffersPageTemplate } from "@/features/offers/offers-page-template";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { buildContentPublishedEnvelope, isShareableContentType } from "@/lib/webhooks/content-published";
import { currentOffersQuery } from "@/sanity/queries";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const offer = {
  _id: "o1",
  title: "Weekday booking offer",
  slug: "weekday",
  summary: "Test summary",
  serviceSlug: "360-photo-booth-hire",
  endDate: "2099-03-31",
  terms: "Test terms",
};

describe("Offers page", () => {
  it("shows each running offer with its last day, terms and an enquiry link for its service", () => {
    const { container } = render(<OffersPageTemplate offers={[offer]} />);
    expect(screen.getByRole("heading", { level: 2, name: offer.title })).toBeInTheDocument();
    expect(screen.getByText("31 March 2099")).toBeInTheDocument();
    expect(screen.getByText(/Test terms/)).toBeInTheDocument();
    expect(container.querySelector("#weekday")).not.toBeNull();
    expect(screen.getByRole("link", { name: /Enquire/ }).getAttribute("href")).toContain(
      "service=360-photo-booth-hire",
    );
  });

  it("invites an enquiry when nothing is running", () => {
    render(<OffersPageTemplate offers={[]} />);
    expect(screen.getByText(/no offers at the moment/i)).toBeInTheDocument();
    expect(screen.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
  });

  it("lets Sanity leave out offers that have not started or have ended", () => {
    expect(currentOffersQuery).toMatch(/startDate <= .*now\(\)/);
    expect(currentOffersQuery).toMatch(/endDate >= .*now\(\)/);
    expect(planRevalidation({ _type: "offer" })).toEqual({ tags: ["offers"], paths: ["/offers/"] });
  });
});

describe("offer.published", () => {
  const document = { _id: "o1", _type: "offer", title: offer.title, slug: offer.slug };

  it("announces a public offer with a link to it", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://mirori.co.uk");
    expect(isShareableContentType("offer")).toBe(true);
    expect(buildContentPublishedEnvelope({ ...document, isPublic: true })).toMatchObject({
      type: "offer.published",
      data: { contentId: "o1", contentType: "offer", url: "https://mirori.co.uk/offers#weekday" },
    });
  });

  it("says nothing about an offer that is not public, or about other content", () => {
    expect(buildContentPublishedEnvelope({ ...document, isPublic: false })).toBeNull();
    expect(buildContentPublishedEnvelope({ ...document, _type: "faq", isPublic: true })).toBeNull();
    expect(isShareableContentType("toString")).toBe(false);
  });
});
