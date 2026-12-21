import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GalleryPage, { generateMetadata } from "@/app/(website)/gallery/page";
import {
  categoriesWithCounts,
  isDisplayableGalleryItem,
  normalizeGalleryItem,
  orderCollectionItems,
  resolveCollectionCopy,
  resolveFeaturedCollection,
  resolveGalleryClosing,
  resolveGalleryHero,
  resolveGalleryIntro,
} from "@/features/gallery/lib/gallery-page";
import { galleryCardAspectClass } from "@/features/gallery/lib/gallery-layout";
import { filterGalleryItems } from "@/features/gallery/lib/gallery-filters";
import { GalleryBrowser } from "@/features/gallery/sections/gallery-browser";
import { GalleryHero } from "@/features/gallery/sections/gallery-hero";
import { isValidHref } from "@/sanity/lib/validation";
import { galleryPageQuery } from "@/sanity/queries";
import { galleryPage as galleryPageSchema } from "@/sanity/schemas/documents/galleryPage";
import { galleryItem as galleryItemSchema } from "@/sanity/schemas/documents/galleryItem";
import type {
  GalleryCategorySummary,
  GalleryItemContent,
  GalleryPageContent,
  MediaRefContent,
} from "@/types/content";

const getGalleryPage = vi.fn();
const getGalleryItems = vi.fn();
const getGalleryCategories = vi.fn();

vi.mock("@/sanity/lib/content", () => ({
  getGalleryPage: () => getGalleryPage(),
  getGalleryItems: () => getGalleryItems(),
  getGalleryCategories: () => getGalleryCategories(),
}));

vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

const STEGA = "\u200b\u200c\u200d\ufeff";

function image(id: string, width = 1200, height = 1600, alt = `${id} alt`): MediaRefContent {
  return {
    source: "sanity",
    sanityImage: {
      alt,
      asset: {
        _id: `image-${id}`,
        url: `https://cdn.sanity.io/images/demo/production/${id}-${width}x${height}.jpg`,
        metadata: { dimensions: { width, height } },
      },
      hotspot: { x: 0.5, y: 0.3 },
    },
  };
}

const weddings: GalleryCategorySummary = { _id: "cat-w", title: "Weddings", slug: "weddings", description: "Ceremonies and receptions." };
const parties: GalleryCategorySummary = { _id: "cat-p", title: "Parties", slug: "parties" };
const booths: GalleryCategorySummary = { _id: "cat-b", title: "Photo booths", slug: "photo-booths" };

function item(id: string, title: string, category: GalleryCategorySummary, extra: Partial<GalleryItemContent> = {}): GalleryItemContent {
  return {
    _id: id,
    title,
    approvalStatus: "approved",
    category,
    media: image(id),
    ...extra,
  };
}

const garden = item("garden", "Wedding Couple in the Garden", weddings, {
  caption: "A couple at golden hour.",
  relatedService: { _id: "svc-w", title: "Wedding Photography", slug: "wedding-event-photography" },
});
const sparkler = item("sparkler", "Sparkler send-off", weddings);
const portraits = item("portraits", "Party portraits", parties);
const booth = item("booth", "360° Photo Booth Experience", booths, { media: image("booth", 1152, 864) });

const fullPage: GalleryPageContent = {
  eyebrow: "Our Work",
  heading: "Moments worth remembering.",
  headingAccent: "worth remembering",
  introduction: "Celebrations, weddings and event experiences captured by Mirori.",
  heroMedia: image("hero", 1728, 2304, "Couple surrounded by sparklers"),
  cta: { label: "Enquire About Your Event", href: "/contact/", style: "primary" },
  secondaryCta: { label: "Browse the Collection", href: "#collection", style: "text" },
  introEyebrow: "The Mirori Collection",
  introHeading: "Every celebration, beautifully remembered.",
  introHeadingAccent: "beautifully remembered",
  introDescription: "A curated collection of celebration moments.",
  featuredEnabled: true,
  featuredHeading: "Signature moments",
  featuredItems: [garden, booth],
  featuredCta: { label: "Explore the Full Collection", href: "#collection", style: "text" },
  collectionHeading: "Browse the collection",
  searchPlaceholder: "Search weddings, booths, parties…",
  emptyStateMessage: "Nothing matches — try another word.",
  closingHeading: "Planning an event of your own?",
  closingCta: { label: "Enquire About Your Event", href: "/contact/", style: "primary" },
  seo: { metaTitle: "Event Photo Gallery", metaDescription: "Explore Mirori moments.", canonicalPath: "/gallery/" },
};

const copy = resolveCollectionCopy(fullPage);
const browserItems = [garden, sparkler, portraits, booth];
const browserCategories = categoriesWithCounts([weddings, parties, booths], browserItems);

function renderBrowser(items = browserItems, categories = browserCategories) {
  return render(<GalleryBrowser items={items} categories={categories} copy={copy} anchorId="collection" />);
}

function lightbox(): HTMLElement {
  return document.querySelector("dialog.mirori-gallery-lightbox") as HTMLElement;
}

beforeEach(() => {
  getGalleryPage.mockResolvedValue(fullPage);
  getGalleryItems.mockResolvedValue([
    garden,
    sparkler,
    portraits,
    booth,
    item("pending", "Pending photo", parties, { approvalStatus: "pending" }),
    item("no-media", "No media", parties, { media: null }),
  ]);
  getGalleryCategories.mockResolvedValue([weddings, parties, booths, { _id: "cat-empty", title: "Festivals", slug: "festivals" }]);
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("Gallery page route", () => {
  it("renders every CMS section with one H1 and correct links", async () => {
    render(await GalleryPage());

    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent("Moments worth remembering.");
    expect(h1[0]!.querySelector("em")).toHaveTextContent("worth remembering");

    expect(screen.getByRole("heading", { level: 2, name: "Every celebration, beautifully remembered." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Signature moments" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Browse the collection" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Planning an event of your own?" })).toBeInTheDocument();

    const enquire = screen.getAllByRole("link", { name: /Enquire About Your Event/ });
    expect(enquire.length).toBe(2);
    for (const link of enquire) expect(link).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.getByRole("link", { name: "Browse the Collection" })).toHaveAttribute("href", "#collection");
    expect(document.getElementById("collection")).not.toBeNull();

    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  });

  it("shows only approved photos with media, with featured photos later in the grid", async () => {
    render(await GalleryPage());
    const collection = document.getElementById("collection")!;
    const tiles = within(collection).getAllByRole("button", { name: /^Open photo:/ });
    expect(tiles.map((tile) => tile.getAttribute("aria-label"))).toEqual([
      "Open photo: Sparkler send-off",
      "Open photo: Party portraits",
      "Open photo: Wedding Couple in the Garden",
      "Open photo: 360° Photo Booth Experience",
    ]);
    expect(screen.queryByText("Pending photo")).toBeNull();
    expect(screen.queryByRole("button", { name: /No media/ })).toBeNull();
  });

  it("moves a photo that reuses the hero image to the end of the grid", async () => {
    getGalleryPage.mockResolvedValue({ ...fullPage, heroMedia: sparkler.media, featuredItems: [] });
    render(await GalleryPage());
    const tiles = within(document.getElementById("collection")!).getAllByRole("button", { name: /^Open photo:/ });
    expect(tiles.map((tile) => tile.getAttribute("aria-label"))).toEqual([
      "Open photo: Wedding Couple in the Garden",
      "Open photo: Party portraits",
      "Open photo: 360° Photo Booth Experience",
      "Open photo: Sparkler send-off",
    ]);
  });

  it("prioritises only the hero image and lazy-loads the rest", async () => {
    const { container } = render(await GalleryPage());
    const images = Array.from(container.querySelectorAll("img"));
    const eager = images.filter((img) => img.getAttribute("loading") !== "lazy");
    expect(eager).toHaveLength(1);
    expect(eager[0]).toHaveAttribute("alt", "Couple surrounded by sparklers");
    for (const img of images) expect(img.getAttribute("alt")).toBeTruthy();
  });

  it("hides empty filters and counts photos per category", async () => {
    render(await GalleryPage());
    const filters = screen.getByRole("group", { name: "Filter photos by category" });
    const names = within(filters).getAllByRole("button").map((button) => button.textContent);
    expect(names).toEqual(["All(4 photos)", "Weddings(2 photos)", "Parties(1 photos)", "Photo booths(1 photos)"]);
    expect(within(filters).queryByRole("button", { name: /Festivals/ })).toBeNull();
  });

  it("renders safely when the page document and items are missing", async () => {
    getGalleryPage.mockResolvedValue(null);
    getGalleryItems.mockResolvedValue(null);
    getGalleryCategories.mockResolvedValue(null);
    render(await GalleryPage());

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gallery");
    expect(screen.getByRole("link", { name: /Enquire About Your Event/ })).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.queryByRole("group", { name: "Filter photos by category" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(/Photographs will appear here/);
    expect(screen.queryByRole("heading", { name: "Signature moments" })).toBeNull();
  });

  it("builds metadata from CMS SEO with the canonical path and hero image", async () => {
    const metadata = await generateMetadata();
    expect(String((metadata.title as { absolute?: string })?.absolute ?? metadata.title)).toContain("Event Photo Gallery");
    expect(metadata.description).toBe("Explore Mirori moments.");
    expect(String(metadata.alternates?.canonical)).toMatch(/\/gallery\/?$/);
    const og = metadata.openGraph?.images;
    expect(JSON.stringify(og)).toContain("hero-1728x2304.jpg");
  });
});

describe("Gallery browser: filters and search", () => {
  it("filters by category with a pressed state", () => {
    renderBrowser();
    const filters = screen.getByRole("group", { name: "Filter photos by category" });
    const weddingsButton = within(filters).getByRole("button", { name: /^Weddings/ });
    fireEvent.click(weddingsButton);

    expect(weddingsButton).toHaveAttribute("aria-pressed", "true");
    expect(within(filters).getByRole("button", { name: /^All/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(2);
    expect(screen.getByText("Ceremonies and receptions.")).toBeInTheDocument();
    expect(screen.getByText("2 of 4 photos in Weddings")).toBeInTheDocument();
  });

  it("searches across title, caption and category, word by word", () => {
    renderBrowser();
    const search = screen.getByRole("searchbox", { name: "Search the gallery" });
    expect(search).toHaveAttribute("placeholder", "Search weddings, booths, parties…");

    fireEvent.change(search, { target: { value: "garden wedding" } });
    expect(screen.getAllByRole("button", { name: /^Open photo:/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Open photo: Wedding Couple in the Garden",
    ]);

    fireEvent.change(search, { target: { value: "golden hour" } });
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(1);

    fireEvent.change(search, { target: { value: "photo booths" } });
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(search).toHaveValue("");
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(4);
  });

  it("combines search with the selected category", () => {
    renderBrowser();
    fireEvent.click(screen.getByRole("button", { name: /^Weddings/ }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "sparkler" } });
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(1);
    expect(screen.getByText("1 of 4 photos in Weddings matching “sparkler”")).toBeInTheDocument();
  });

  it("shows the CMS empty state and resets filters", () => {
    renderBrowser();
    fireEvent.click(screen.getByRole("button", { name: /^Parties/ }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "sparkler" } });

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Nothing matches — try another word.");
    fireEvent.click(within(status).getByRole("button", { name: "Show all photos" }));
    expect(screen.getAllByRole("button", { name: /^Open photo:/ })).toHaveLength(4);
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("clears the search with Escape", () => {
    renderBrowser();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "zzz" } });
    fireEvent.keyDown(search, { key: "Escape" });
    expect(search).toHaveValue("");
  });
});

describe("Gallery lightbox from the grid", () => {
  it("opens the selected photo and navigates next and previous", () => {
    renderBrowser();
    fireEvent.click(screen.getByRole("button", { name: "Open photo: Party portraits" }));
    const dialog = lightbox();
    expect(within(dialog).getByText("Party portraits")).toBeInTheDocument();
    expect(within(dialog).getByText("3 / 4")).toBeInTheDocument();

    const next = within(dialog).getAllByRole("button", { name: "Next photograph" });
    fireEvent.click(next[next.length - 1]!);
    expect(within(lightbox()).getByText("360° Photo Booth Experience")).toBeInTheDocument();

    const previous = within(lightbox()).getAllByRole("button", { name: "Previous photograph" });
    fireEvent.click(previous[0]!);
    expect(within(lightbox()).getByText("Party portraits")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(within(lightbox()).getByText("360° Photo Booth Experience")).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the originating photo", () => {
    renderBrowser();
    const tile = screen.getByRole("button", { name: "Open photo: Sparkler send-off" });
    act(() => tile.focus());
    fireEvent.click(tile);
    expect(within(lightbox()).getByText("Sparkler send-off")).toBeInTheDocument();
    expect(document.activeElement).toHaveAccessibleName("Close gallery preview");
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(within(lightbox()).queryByText("Sparkler send-off")).toBeNull();
    expect(document.activeElement).toBe(tile);
    expect(document.body.style.overflow).toBe("");
  });

  it("links a photo to its related experience page", () => {
    renderBrowser();
    fireEvent.click(screen.getByRole("button", { name: "Open photo: Wedding Couple in the Garden" }));
    expect(within(lightbox()).getByRole("link", { name: /Explore Wedding Photography/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/experiences\/wedding-event-photography\/?$/),
    );
  });
});

describe("Video items", () => {
  const poster = image("poster", 1600, 900, "Clip poster");
  const clip = item("clip", "First dance clip", weddings, {
    media: {
      source: "r2",
      r2: { objectKey: "clip.mp4", publicUrl: "https://media.example.com/clip.mp4", mediaType: "video" },
    },
    posterImage: poster,
  });
  const noPoster = item("raw", "Raw clip", weddings, {
    media: {
      source: "r2",
      r2: { objectKey: "raw.mp4", publicUrl: "https://media.example.com/raw.mp4", mediaType: "video" },
    },
  });

  it("shows a poster tile in the grid and only loads video in the lightbox", () => {
    const { container } = renderBrowser([clip, noPoster, sparkler], categoriesWithCounts([weddings], [clip, noPoster, sparkler]));

    expect(container.querySelector("ul video")).toBeNull();
    const tile = screen.getByRole("button", { name: "Play video: First dance clip" });
    expect(tile.querySelector("img")).toHaveAttribute("alt", "Clip poster");
    expect(screen.getByRole("button", { name: "Play video: Raw clip" })).toHaveTextContent("Video");

    fireEvent.click(tile);
    const video = lightbox().querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).not.toHaveAttribute("autoplay");
    expect(video.getAttribute("poster")).toContain("poster");
  });

  it("treats videos with a playable source as displayable", () => {
    expect(isDisplayableGalleryItem(clip)).toBe(true);
    expect(isDisplayableGalleryItem(noPoster)).toBe(true);
    expect(isDisplayableGalleryItem({ ...clip, media: null, posterImage: null })).toBe(false);
  });
});

describe("Gallery view-model", () => {
  it("excludes unapproved items everywhere", () => {
    for (const status of ["draft", "pending", "rejected", null]) {
      expect(isDisplayableGalleryItem({ ...sparkler, approvalStatus: status })).toBe(false);
    }
    const featured = resolveFeaturedCollection({
      featuredItems: [{ ...garden, approvalStatus: "pending" }, null, booth, booth],
    });
    expect(featured?.items.map((entry) => entry._id)).toEqual(["booth"]);
  });

  it("respects the featured collection switch and caps it at three", () => {
    expect(resolveFeaturedCollection({ ...fullPage, featuredEnabled: false })).toBeNull();
    expect(resolveFeaturedCollection({ ...fullPage, featuredItems: [] })).toBeNull();
    expect(resolveFeaturedCollection({ featuredItems: [garden] })?.heading).toBe("Featured moments");
    const many = resolveFeaturedCollection({ featuredItems: [garden, sparkler, portraits, booth] });
    expect(many?.items).toHaveLength(3);
  });

  it("hides the featured section on the page when disabled", async () => {
    getGalleryPage.mockResolvedValue({ ...fullPage, featuredEnabled: false });
    render(await GalleryPage());
    expect(screen.queryByRole("heading", { name: "Signature moments" })).toBeNull();
    const collection = document.getElementById("collection")!;
    expect(within(collection).getAllByRole("button", { name: /^Open photo:/ })[0]).toHaveAccessibleName(
      "Open photo: Wedding Couple in the Garden",
    );
  });

  it("falls back safely when optional fields are empty", () => {
    const hero = resolveGalleryHero({});
    expect(hero.heading).toBe("Gallery");
    expect(hero.primaryCta.href).toBe("/contact/");
    expect(hero.secondaryCta).toBeNull();
    expect(hero.media).toBeNull();
    expect(resolveGalleryIntro({})).toBeNull();
    expect(resolveGalleryClosing({})).toBeNull();
    expect(resolveGalleryClosing({ closingHeading: "Ready?" })?.cta.href).toBe("/contact/");
    expect(resolveCollectionCopy({}).heading).toBe("Browse the collection");
    expect(resolveGalleryHero({ heading: "Moments", headingAccent: "Not here" }).headingAccent).toBeNull();
    expect(resolveGalleryHero({ cta: { label: "", href: "/x/" } }).primaryCta.label).toBe("Enquire About Your Event");
  });

  it("orders featured photos last without dropping any", () => {
    const ordered = orderCollectionItems([garden, sparkler, booth, portraits], new Set(["garden", "booth"]));
    expect(ordered.map((entry) => entry._id)).toEqual(["sparkler", "portraits", "garden", "booth"]);
    expect(orderCollectionItems([garden], new Set())).toEqual([garden]);
  });

  it("varies card crops and honours an explicit shape", () => {
    const shapes = [0, 1, 2, 3].map((index) => galleryCardAspectClass(sparkler, index));
    expect(new Set(shapes).size).toBeGreaterThan(1);
    expect(galleryCardAspectClass(booth, 0)).toBe("aspect-[4/3]");
    expect(galleryCardAspectClass({ ...sparkler, cardShape: "square" }, 2)).toBe("aspect-square");
  });
});

describe("Sanity preview (stega) safety", () => {
  it("cleans encoded slugs, status and shape so filtering and styling still work", () => {
    const encodedCategory = { ...parties, slug: `parties${STEGA}` };
    const encoded = normalizeGalleryItem({
      ...portraits,
      approvalStatus: `approved${STEGA}`,
      cardShape: `tall${STEGA}`,
      category: encodedCategory,
    });
    expect(encoded.category?.slug).toBe("parties");
    expect(encoded.approvalStatus).toBe("approved");
    expect(galleryCardAspectClass(encoded, 0)).toBe("aspect-[2/3]");
    expect(filterGalleryItems({ items: [encoded], categorySlug: "parties", search: "" })).toHaveLength(1);
    expect(isDisplayableGalleryItem({ ...portraits, approvalStatus: `approved${STEGA}` })).toBe(true);
  });

  it("keeps hero links, accents and heading sizes stable with encoded strings", () => {
    render(
      <GalleryHero
        page={{
          ...fullPage,
          heading: `Moments worth remembering.${STEGA}`,
          headingAccent: `worth remembering${STEGA}`,
          cta: { label: "Enquire", href: `/contact/${STEGA}`, style: `primary${STEGA}` as "primary" },
          secondaryCta: { label: "Browse", href: `#collection${STEGA}`, style: "text" },
        }}
      />,
    );
    expect(screen.getByRole("link", { name: /Enquire/ })).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.getByRole("link", { name: "Browse" })).toHaveAttribute("href", "#collection");
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.querySelector("em")).toHaveTextContent("worth remembering");
    expect(h1.className).toContain("lg:text-[clamp(3rem,5vw,4.25rem)]");
  });
});

describe("CMS contract", () => {
  it("queries the new gallery page fields and filters featured items to approved", () => {
    for (const field of [
      "headingAccent",
      "heroMobileMedia",
      "secondaryCta",
      "introHeading",
      "featuredEnabled",
      "featuredCta",
      "collectionHeading",
      "searchPlaceholder",
      "emptyStateMessage",
      "closingHeading",
      "closingCta",
    ]) {
      expect(galleryPageQuery).toContain(field);
    }
    expect(galleryPageQuery).toContain('featuredItems[@->approvalStatus == "approved"]->');
  });

  it("groups gallery page fields and keeps new fields optional", () => {
    const fields = galleryPageSchema.fields as Array<{ name: string; group?: string; validation?: unknown }>;
    const byName = new Map(fields.map((field) => [field.name, field]));
    const groups: Record<string, string> = {
      heading: "hero",
      heroMedia: "hero",
      introHeading: "intro",
      featuredItems: "featured",
      collectionHeading: "collection",
      closingHeading: "closing",
      seo: "seo",
    };
    for (const [name, group] of Object.entries(groups)) expect(byName.get(name)?.group).toBe(group);
    expect((galleryItemSchema.fields as Array<{ name: string }>).some((field) => field.name === "cardShape")).toBe(true);
  });

  it("accepts same-page section links in CMS buttons", () => {
    expect(isValidHref("#collection")).toBe(true);
    expect(isValidHref("#equipment")).toBe(true);
    expect(isValidHref("#")).toBe(false);
    expect(isValidHref("#bad anchor")).toBe(false);
  });
});
