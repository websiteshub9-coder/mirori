import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  CATEGORY_IDS,
  PHOTOGRAPHY_DIR,
  servicePhotography,
} from "../../scripts/media-seed/service-photography.manifest.mjs";
import { ServicePanelMedia } from "@/features/homepage/components/service-panel-media";
import {
  filterGalleryItems,
  isPublicGalleryEligible,
} from "@/features/gallery/lib/gallery-filters";
import {
  getServicePanelImage,
  hotspotObjectPosition,
} from "@/lib/content/service-panel";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { serviceCardFields } from "@/sanity/queries/fragments";
import { contentTags } from "@/sanity/queries";
import type {
  GalleryItemContent,
  MediaRefContent,
  ServiceCardContent,
} from "@/types/content";

afterEach(cleanup);

/** Read pixel dimensions from a JPEG's SOF marker (no image dependency needed). */
function jpegSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  let offset = 2;
  while (offset < buf.length) {
    if (buf[offset] !== 0xff) throw new Error("Invalid JPEG");
    const marker = buf[offset + 1]!;
    const length = buf.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error("No SOF marker");
}

function sanityMedia(
  id: string,
  alt: string,
  hotspot?: { x: number; y: number },
): MediaRefContent {
  return {
    source: "sanity",
    sanityImage: {
      alt,
      hotspot: hotspot ? { ...hotspot, width: 0.9, height: 0.6 } : null,
      asset: {
        _id: id,
        url: `https://cdn.sanity.io/images/proj/production/${id}-768x1024.jpg`,
        metadata: { dimensions: { width: 768, height: 1024 } },
      },
    },
  };
}

/** Same shape the GROQ projection returns for the four seeded gallery items. */
const seededGallery: GalleryItemContent[] = servicePhotography.map((entry) => ({
  _id: entry.galleryId,
  title: entry.title,
  slug: entry.slug,
  caption: entry.caption,
  altText: entry.alt,
  approvalStatus: "approved",
  sortOrder: entry.sortOrder,
  media: sanityMedia(`image-${entry.key}`, entry.alt),
  category: {
    _id: entry.categoryId,
    title: entry.categoryId === CATEGORY_IDS.photoBooths ? "Photo booths" : "Weddings",
    slug: entry.categoryId === CATEGORY_IDS.photoBooths ? "photo-booths" : "weddings",
  },
  relatedService: { _id: entry.serviceId, title: entry.title, slug: entry.serviceSlug },
}));

const existingItem: GalleryItemContent = {
  _id: "gallery-item-sparkler-send-off",
  title: "Sparkler send-off",
  approvalStatus: "approved",
  media: sanityMedia("image-existing", "Couple surrounded by wedding sparklers"),
  category: { _id: "c", title: "Weddings", slug: "weddings" },
};

describe("service photography manifest", () => {
  it("covers the four services with the requested mapping and metadata", () => {
    const bySlug = Object.fromEntries(servicePhotography.map((e) => [e.serviceSlug, e]));
    expect(Object.keys(bySlug).sort()).toEqual([
      "360-photo-booth-hire",
      "ai-photo-booth-hire",
      "event-equipment-supplies",
      "wedding-event-photography",
    ]);
    expect(bySlug["360-photo-booth-hire"]?.title).toBe("360° Photo Booth Experience");
    expect(bySlug["360-photo-booth-hire"]?.categoryId).toBe(CATEGORY_IDS.photoBooths);
    expect(bySlug["ai-photo-booth-hire"]?.title).toBe("Interactive Photo Booth Experience");
    expect(bySlug["wedding-event-photography"]?.categoryId).toBe(CATEGORY_IDS.weddings);
    expect(bySlug["event-equipment-supplies"]?.title).toBe("Floral Event Backdrop Setup");
  });

  it("uses stable unique ids, slugs and display orders", () => {
    const ids = servicePhotography.map((e) => e.galleryId);
    expect(new Set(ids).size).toBe(4);
    expect(new Set(servicePhotography.map((e) => e.slug)).size).toBe(4);
    expect(new Set(servicePhotography.map((e) => e.sortOrder)).size).toBe(4);
    for (const entry of servicePhotography) {
      expect(entry.alt.length).toBeGreaterThan(20);
      expect(entry.alt.length).toBeLessThanOrEqual(160);
      expect(entry.caption.length).toBeLessThanOrEqual(200);
      expect(entry.hotspot.x).toBeGreaterThan(0);
      expect(entry.hotspot.y).toBeLessThan(1);
    }
  });

  it("ships true 1728×2304 masters and keeps the 768px copies untouched", () => {
    for (const entry of servicePhotography) {
      const hd = resolve(process.cwd(), PHOTOGRAPHY_DIR, entry.file);
      expect(existsSync(hd)).toBe(true);
      expect(statSync(hd).size).toBeLessThan(2_500_000);
      expect(jpegSize(hd)).toEqual({ width: 1728, height: 2304 });
      expect(entry.supersededFiles.length).toBeGreaterThan(0);

      const original = resolve(process.cwd(), PHOTOGRAPHY_DIR, "original", entry.legacyFile);
      expect(jpegSize(original)).toEqual({ width: 768, height: 1024 });
    }
  });

  it("never stores filesystem paths or hardcoded URLs in document fields", () => {
    const serialised = JSON.stringify(
      servicePhotography.map(({ file, hotspot, ...doc }) => {
        void file;
        void hotspot;
        return doc;
      }),
    );
    expect(serialised).not.toMatch(/https?:\/\//);
    expect(serialised).not.toMatch(/[A-Za-z]:\\|scripts\/media-seed/);
  });
});

describe("homepage service panel image resolution", () => {
  const hero = sanityMedia("image-hero", "Old landscape hero");
  const panel = sanityMedia("image-panel", "New panel photo", { x: 0.5, y: 0.3 });

  it("prefers the dedicated panel image, mapped per service", () => {
    for (const entry of servicePhotography) {
      const service: Pick<ServiceCardContent, "homepagePanelImage" | "heroMedia"> = {
        heroMedia: hero,
        homepagePanelImage: sanityMedia(`image-${entry.key}`, entry.alt),
      };
      expect(getServicePanelImage(service)?.sanityImage?.asset?._id).toBe(
        `image-${entry.key}`,
      );
    }
  });

  it("falls back to hero media when the panel image is missing or empty", () => {
    expect(getServicePanelImage({ heroMedia: hero })).toBe(hero);
    expect(getServicePanelImage({ heroMedia: hero, homepagePanelImage: null })).toBe(hero);
    expect(
      getServicePanelImage({
        heroMedia: hero,
        homepagePanelImage: { source: "sanity", sanityImage: null },
      }),
    ).toBe(hero);
    expect(getServicePanelImage({})).toBeNull();
    expect(getServicePanelImage({ heroMedia: panel })).toBe(panel);
  });

  it("derives object-position from the Studio hotspot", () => {
    expect(hotspotObjectPosition(panel)).toBe("50.0% 30.0%");
    expect(hotspotObjectPosition(hero)).toBeUndefined();
    expect(hotspotObjectPosition(null)).toBeUndefined();
    expect(hotspotObjectPosition(sanityMedia("x", "a", { x: 2, y: -1 }))).toBe("100.0% 0.0%");
  });

  it("is fetched by the shared service projection", () => {
    expect(serviceCardFields).toContain("homepagePanelImage{");
  });

  it("renders responsive attributes without layout shift", () => {
    const sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";
    const { container } = render(
      <ServicePanelMedia heroMedia={panel} sizes={sizes} priority={false} />,
    );
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("alt")).toBe("New panel photo");
    expect(img?.getAttribute("sizes")).toBe(sizes);
    expect(img?.getAttribute("srcset")).toMatch(/ \d+w/);
    expect(img?.getAttribute("loading")).toBe("lazy");
    expect(img?.style.objectPosition).toBe("50% 30%");
    // fill layout inside an absolutely positioned box → no CLS
    expect(img?.getAttribute("class")).toContain("object-cover");
  });

  it("allows q=90 and modern formats in the image pipeline config", async () => {
    const { default: nextConfig } = await import("../../next.config");
    expect(nextConfig.images?.qualities).toContain(90);
    expect(nextConfig.images?.formats).toEqual(["image/avif", "image/webp"]);
    expect(nextConfig.images?.deviceSizes).not.toContain(3840);
  });

  it("marks only priority panels as eager", () => {
    const { container } = render(
      <ServicePanelMedia heroMedia={panel} sizes="100vw" priority />,
    );
    expect(container.querySelector("img")?.getAttribute("loading")).not.toBe("lazy");
  });

  it("renders a neutral placeholder instead of a broken image when no media exists", () => {
    const { container } = render(<ServicePanelMedia heroMedia={null} sizes="100vw" />);
    expect(container.querySelector("img")).toBeNull();
  });
});

describe("gallery with the four new items", () => {
  const all = [existingItem, ...seededGallery];

  it("keeps existing items and makes new items publicly eligible only when approved", () => {
    expect(all.filter(isPublicGalleryEligible)).toHaveLength(5);
    const pending = { ...seededGallery[0]!, approvalStatus: "pending" as const };
    expect(isPublicGalleryEligible(pending)).toBe(false);
    expect(isPublicGalleryEligible(existingItem)).toBe(true);
  });

  it("an item with missing optional media is simply not shown, never a crash", () => {
    const noMedia: GalleryItemContent = { ...seededGallery[1]!, media: null };
    expect(isPublicGalleryEligible(noMedia)).toBe(false);
    expect(() => filterGalleryItems({ items: [noMedia], categorySlug: null, search: "" })).not.toThrow();
  });

  it("filters by the existing categories", () => {
    const booths = filterGalleryItems({ items: all, categorySlug: "photo-booths", search: "" });
    expect(booths.map((i) => i._id)).toEqual([
      "gallery-item-360-photo-booth-experience",
      "gallery-item-interactive-photo-booth-experience",
    ]);
    const weddings = filterGalleryItems({ items: all, categorySlug: "weddings", search: "" });
    expect(weddings.map((i) => i._id)).toContain("gallery-item-sparkler-send-off");
    expect(weddings.map((i) => i._id)).toContain("gallery-item-floral-event-backdrop-setup");
  });

  it("finds the new items through search", () => {
    const hits = filterGalleryItems({ items: all, categorySlug: null, search: "backdrop" });
    expect(hits.map((i) => i._id)).toEqual(["gallery-item-floral-event-backdrop-setup"]);
    expect(
      filterGalleryItems({ items: all, categorySlug: null, search: "garden" }).length,
    ).toBe(1);
  });

  it("reuses one asset reference per photo (no duplicate binaries)", () => {
    const assets = seededGallery.map((i) => i.media?.sanityImage?.asset?._id);
    expect(new Set(assets).size).toBe(4);
  });
});

describe("revalidation coverage for service imagery", () => {
  it("service edits refresh the homepage, service page, gallery and tagged caches", () => {
    const plan = planRevalidation({
      _type: "service",
      slug: { current: "wedding-event-photography" },
    });
    expect(plan.tags).toEqual(
      expect.arrayContaining([
        contentTags.services,
        contentTags.homepage,
        contentTags.gallery,
        "service:wedding-event-photography",
      ]),
    );
    expect(plan.paths).toEqual(expect.arrayContaining(["/", "/gallery/"]));
    expect(plan.paths.some((p) => p.includes("wedding-event-photography"))).toBe(true);
  });

  it("gallery item edits refresh gallery and homepage", () => {
    const plan = planRevalidation({ _type: "galleryItem" });
    expect(plan.paths).toEqual(expect.arrayContaining(["/", "/gallery/"]));
  });
});
