import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  EXPERIENCE_ANCHOR_ID,
  EXPERIENCES_INDEX_HREF,
  isExperienceLayout,
  resolveClosingCta,
  resolveExperienceGallery,
  resolveExperienceHero,
  resolveGalleryCta,
  resolveIntroMedia,
  splitHeadingAccent,
} from "@/features/services/lib/experience-page";
import {
  buildServiceBreadcrumbJsonLd,
  buildServiceJsonLd,
} from "@/features/services/lib/service-json-ld";
import { ServiceExperienceTemplate } from "@/features/services/templates/service-experience-template";
import { serviceBySlugQuery } from "@/sanity/queries";
import type {
  GalleryItemContent,
  MediaRefContent,
  ServiceDetailContent,
} from "@/types/content";

const loadServicePageData = vi.fn();
vi.mock("@/features/services/load-service", () => ({
  loadServicePageData: (slug: string) => loadServicePageData(slug),
  listServiceSlugsForStaticParams: async () => ["360-photo-booth-hire"],
}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

function media(id: string, alt: string): MediaRefContent {
  return {
    source: "sanity",
    sanityImage: {
      alt,
      hotspot: { x: 0.5, y: 0.4, width: 0.8, height: 0.7 },
      asset: {
        _id: `image-${id}`,
        url: `https://cdn.sanity.io/images/proj/production/${id}-1728x2304.jpg`,
        metadata: { dimensions: { width: 1728, height: 2304 } },
      },
    },
  };
}

function galleryItem(id: string, title: string, approvalStatus = "approved"): GalleryItemContent {
  return { _id: id, title, approvalStatus, media: media(id, `${title} alt`) };
}

const service360: ServiceDetailContent = {
  _id: "service-360-photo-booth-hire",
  title: "360 Photo Booth Hire",
  slug: "360-photo-booth-hire",
  shortDescription: "Fun 360° videos to remember your event.",
  pageLayout: "experience",
  eyebrow: "THE MIRORI EXPERIENCE",
  heroHeading: "360° Photo Booth Hire",
  heroDescription:
    "Immersive 360° videos that capture the energy, style and unforgettable moments of your event.",
  heroMedia: media("hero", "Guests celebrating on a 360 platform"),
  cta: { label: "Enquire Now", href: "/contact/?service=360-photo-booth-hire", style: "primary" },
  secondaryCta: { label: "Explore the Experience", href: "#experience", style: "text" },
  benefits: [
    { title: "A moment in motion", description: "Cinematic, slow-motion videos.", iconKey: "motion" },
    { title: "Instant shareable videos", description: "Send straight to your guests.", iconKey: "share" },
    { title: "Professional attendant", description: "Full setup and on-the-day support.", iconKey: "team" },
    { title: "UK-wide hire", description: "London, Manchester and beyond.", iconKey: "location" },
  ],
  introHeading: "Make every moment unforgettable.",
  introHeadingAccent: "unforgettable",
  introSubheading: "A show-stopping experience for any event.",
  introMedia: media("intro", "Guest spinning on a 360 platform"),
  description: [
    {
      _type: "block",
      _key: "a",
      style: "normal",
      children: [{ _type: "span", _key: "s", text: "Immersive, shareable slow-motion videos." }],
    },
  ],
  features: [
    { title: "Cinematic 360° capture", description: "Studio-quality, slow-motion videos.", iconKey: "camera" },
    { title: "Fully hosted experience", description: "We handle setup and operation.", iconKey: "hosted" },
    { title: "Instant sharing", description: "Guests can view and share.", iconKey: "share" },
  ],
  howItWorksHeading: "How it works",
  howItWorks: [
    { title: "Step on", description: "Guests step onto the platform.", stepNumber: 1, iconKey: "platform" },
    { title: "Strike a pose", description: "The camera spins around.", stepNumber: 2 },
    { title: "Share the moment", description: "Receive your video instantly.", stepNumber: 3 },
  ],
  galleryHeading: "See the 360° experience in action.",
  gallery: [galleryItem("g-experience", "360° Photo Booth Experience"), galleryItem("g-glamour", "360 glamour")],
  relatedGallery: [galleryItem("g-glamour", "360 glamour"), galleryItem("g-extra", "Spin moment")],
  enquiryHeading: "Ready to create a moment worth replaying?",
  enquiryDescription: "Tell us about your event and we'll tailor the perfect 360° experience for you.",
  enquiryCta: { label: "Get a quote", href: "/contact/?service=360-photo-booth-hire", style: "primary" },
};

describe("experience layout selection", () => {
  it("only opts in when the CMS layout is experience", () => {
    expect(isExperienceLayout(service360)).toBe(true);
    expect(isExperienceLayout({ pageLayout: "standard" })).toBe(false);
    expect(isExperienceLayout({ pageLayout: null })).toBe(false);
    expect(isExperienceLayout({})).toBe(false);
  });

  it("ignores invisible stega markers added in draft previews", () => {
    expect(isExperienceLayout({ pageLayout: "experience\u200b\u200c\u200d\ufeff" as "experience" })).toBe(true);
  });

  it("queries every experience field plus approved related gallery items", () => {
    for (const field of [
      "pageLayout",
      "heroHeading",
      "heroDescription",
      "heroMobileMedia",
      "benefitsHeading",
      "introHeading",
      "introHeadingAccent",
      "introSubheading",
      "introMedia",
      "howItWorksHeading",
      "galleryHeading",
      "galleryCta",
      "enquiryCta",
      "iconKey",
    ]) {
      expect(serviceBySlugQuery).toContain(field);
    }
    expect(serviceBySlugQuery).toMatch(
      /"relatedGallery": \*\[_type == "galleryItem" && approvalStatus == "approved" && relatedService\._ref == \^\._id\]/,
    );
  });
});

describe("experience field mapping and fallbacks", () => {
  it("maps hero fields and defaults the primary CTA to a service enquiry", () => {
    const hero = resolveExperienceHero(service360);
    expect(hero.heading).toBe("360° Photo Booth Hire");
    expect(hero.eyebrow).toBe("THE MIRORI EXPERIENCE");
    expect(hero.primaryCta.href).toBe("/contact/?service=360-photo-booth-hire");
    expect(hero.secondaryCta?.href).toBe(`#${EXPERIENCE_ANCHOR_ID}`);

    const bare = resolveExperienceHero({ _id: "x", title: "360 Photo Booth Hire", slug: "360-photo-booth-hire" });
    expect(bare.heading).toBe("360 Photo Booth Hire");
    expect(bare.description).toBeNull();
    expect(bare.primaryCta).toMatchObject({ label: "Enquire Now", href: "/contact/?service=360-photo-booth-hire" });
    expect(bare.secondaryCta).toBeNull();
    expect(bare.media).toBeNull();
  });

  it("falls back from hero description to the short description", () => {
    const hero = resolveExperienceHero({ ...service360, heroDescription: "  " });
    expect(hero.description).toBe("Fun 360° videos to remember your event.");
  });

  it("drops CTAs with an empty label or link", () => {
    const hero = resolveExperienceHero({ ...service360, secondaryCta: { label: "Explore", href: " " } });
    expect(hero.secondaryCta).toBeNull();
  });

  it("chooses the intro image from intro, panel, then hero media", () => {
    expect(resolveIntroMedia(service360)).toBe(service360.introMedia);
    expect(resolveIntroMedia({ ...service360, introMedia: null })).toBe(service360.heroMedia);
    expect(resolveIntroMedia({ ...service360, introMedia: null, heroMedia: null })).toBeNull();
  });

  it("splits the heading accent only when it appears in the heading", () => {
    expect(splitHeadingAccent("Make every moment unforgettable.", "unforgettable")).toEqual({
      before: "Make every moment ",
      accent: "unforgettable",
      after: ".",
    });
    expect(splitHeadingAccent("Make every moment unforgettable.", "magical")).toBeNull();
    expect(splitHeadingAccent("Make every moment unforgettable.", "")).toBeNull();
  });

  it("defaults the closing banner and gallery CTAs", () => {
    const closing = resolveClosingCta({ _id: "x", title: "360 Photo Booth Hire", slug: "360-photo-booth-hire" });
    expect(closing.cta).toMatchObject({ label: "Get a quote", href: "/contact/?service=360-photo-booth-hire" });
    expect(resolveGalleryCta(service360)).toMatchObject({ label: "View Gallery", href: "/gallery/" });
  });
});

describe("experience gallery selection", () => {
  it("puts curated references first, tops up with related items, dedupes and caps", () => {
    const ids = resolveExperienceGallery(service360).map((item) => item._id);
    expect(ids).toEqual(["g-experience", "g-glamour", "g-extra"]);

    const many = Array.from({ length: 9 }, (_, i) => galleryItem(`r${i}`, `Related ${i}`));
    expect(resolveExperienceGallery({ ...service360, gallery: [], relatedGallery: many })).toHaveLength(6);
  });

  it("never shows unapproved, missing or image-less items", () => {
    const items = resolveExperienceGallery({
      ...service360,
      gallery: [
        galleryItem("pending", "Pending", "pending"),
        null as unknown as GalleryItemContent,
        { _id: "no-media", title: "No media", approvalStatus: "approved", media: null },
      ],
      relatedGallery: [],
    });
    expect(items).toEqual([]);
  });

  it("returns nothing (no invented content) when the CMS has no gallery", () => {
    expect(resolveExperienceGallery({ ...service360, gallery: null, relatedGallery: null })).toEqual([]);
  });
});

describe("experience structured data", () => {
  it("builds a three-level breadcrumb ending at the canonical service URL", () => {
    const crumbs = buildServiceBreadcrumbJsonLd(service360);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement.map((item) => item.name)).toEqual([
      "Home",
      "Experiences",
      "360° Photo Booth Hire",
    ]);
    expect(crumbs.itemListElement[2]!.item).toMatch(/\/experiences\/360-photo-booth-hire\/$/);
  });

  it("does not invent prices, offers or ratings", () => {
    const data = buildServiceJsonLd(service360);
    expect(data["@type"]).toBe("Service");
    expect(data.offers).toBeUndefined();
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
  });
});

describe("ServiceExperienceTemplate", () => {
  it("renders every CMS section with working CTAs and anchor", () => {
    const { container } = render(<ServiceExperienceTemplate service={service360} />);

    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(breadcrumb).getByRole("link", { name: "Experiences" })).toHaveAttribute(
      "href",
      EXPERIENCES_INDEX_HREF,
    );
    expect(within(breadcrumb).getByText("360° Photo Booth Hire")).toHaveAttribute("aria-current", "page");

    expect(screen.getByRole("heading", { level: 1, name: "360° Photo Booth Hire" })).toBeInTheDocument();
    expect(screen.getByText("THE MIRORI EXPERIENCE")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Enquire Now/ })).toHaveAttribute(
      "href",
      "/contact?service=360-photo-booth-hire",
    );
    expect(screen.getByRole("link", { name: "Explore the Experience" })).toHaveAttribute("href", "#experience");
    expect(container.querySelector(`#${EXPERIENCE_ANCHOR_ID}`)).not.toBeNull();

    for (const title of ["A moment in motion", "Instant shareable videos", "Professional attendant", "UK-wide hire"]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 2, name: "Make every moment unforgettable." })).toBeInTheDocument();
    expect(screen.getByText("unforgettable").tagName).toBe("EM");
    expect(screen.getByText("A show-stopping experience for any event.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cinematic 360° capture" })).toBeInTheDocument();

    const steps = screen.getByRole("heading", { level: 2, name: "How it works" }).closest("section")!;
    expect(within(steps).getAllByRole("listitem")).toHaveLength(3);
    expect(within(steps).getByRole("heading", { name: /^Step 1:\s*Step on$/ })).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /View Gallery/ })).toHaveAttribute("href", "/gallery");
    expect(screen.getByRole("heading", { name: "Ready to create a moment worth replaying?" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get a quote/ })).toHaveAttribute(
      "href",
      "/contact?service=360-photo-booth-hire",
    );

    expect(container.querySelector("form")).toBeNull();
    expect(container.querySelector("footer")).toBeNull();
    expect(container.querySelector("header")).toBeNull();
  });

  it("only gives the hero image priority loading", () => {
    const { container } = render(<ServiceExperienceTemplate service={service360} />);
    const images = [...container.querySelectorAll("img")];
    const hero = images.find((img) => img.alt === "Guests celebrating on a 360 platform")!;
    expect(hero.getAttribute("loading")).not.toBe("lazy");
    for (const img of images.filter((image) => image !== hero)) {
      expect(img.getAttribute("loading")).toBe("lazy");
    }
  });

  it("opens the shared gallery lightbox from a preview image", () => {
    render(<ServiceExperienceTemplate service={service360} />);
    fireEvent.click(screen.getByRole("button", { name: "Open image: 360 glamour" }));
    expect(screen.getByRole("button", { name: "Close gallery preview" })).toBeInTheDocument();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
  });

  it("emits Service and BreadcrumbList JSON-LD", () => {
    const { container } = render(<ServiceExperienceTemplate service={service360} />);
    const json = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(json.map((entry: { "@type": string }) => entry["@type"])).toEqual(["Service", "BreadcrumbList"]);
  });

  it("omits empty sections safely when optional content is missing", () => {
    const { container } = render(
      <ServiceExperienceTemplate
        service={{ _id: "x", title: "360 Photo Booth Hire", slug: "360-photo-booth-hire", pageLayout: "experience" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "360 Photo Booth Hire" })).toBeInTheDocument();
    expect(screen.getByText("Image coming soon")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "How it works" })).toBeNull();
    expect(screen.queryByRole("link", { name: /View Gallery/ })).toBeNull();
    expect(container.querySelector(`#${EXPERIENCE_ANCHOR_ID}`)).not.toBeNull();
    expect(screen.getByRole("link", { name: /Get a quote/ })).toHaveAttribute(
      "href",
      "/contact?service=360-photo-booth-hire",
    );
  });
});

describe("experience route", () => {
  beforeEach(() => loadServicePageData.mockReset());

  it("renders the experience template only for opted-in services", async () => {
    const { default: Page } = await import("@/app/(website)/experiences/[slug]/page");

    loadServicePageData.mockResolvedValue({ service: service360, relatedServices: [], usingFixtures: false });
    const experience = render(await Page({ params: Promise.resolve({ slug: "360-photo-booth-hire" }) }));
    expect(experience.container.querySelector("#experience")).not.toBeNull();
    experience.unmount();

    loadServicePageData.mockResolvedValue({
      service: { ...service360, _id: "ai", slug: "ai-photo-booth-hire", title: "AI Photo Booth Hire", pageLayout: null },
      relatedServices: [],
      usingFixtures: false,
    });
    const standard = render(await Page({ params: Promise.resolve({ slug: "ai-photo-booth-hire" }) }));
    expect(standard.container.querySelector("#experience")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "AI Photo Booth Hire" })).toBeInTheDocument();
  });

  it("uses CMS SEO with the experience hero as fallbacks", async () => {
    const { generateMetadata } = await import("@/app/(website)/experiences/[slug]/page");
    loadServicePageData.mockResolvedValue({
      service: {
        ...service360,
        seo: { canonicalPath: "/experiences/360-photo-booth-hire/" },
      },
      relatedServices: [],
      usingFixtures: false,
    });
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: "360-photo-booth-hire" }) });
    expect(String(metadata.title)).toContain("360° Photo Booth Hire");
    expect(metadata.description).toBe(service360.heroDescription);
    expect(String(metadata.alternates?.canonical)).toMatch(/\/experiences\/360-photo-booth-hire\/$/);
    const og = metadata.openGraph?.images;
    expect(JSON.stringify(og)).toContain("hero-1728x2304.jpg");
  });
});

describe("shared layout chrome", () => {
  it("keeps the shared site header and footer in the website layout", () => {
    const layout = readFileSync(resolve(process.cwd(), "src/app/(website)/layout.tsx"), "utf8");
    expect(layout).toMatch(/<SiteHeader\b/);
    expect(layout).toMatch(/<SiteFooter\b/);
  });
});
