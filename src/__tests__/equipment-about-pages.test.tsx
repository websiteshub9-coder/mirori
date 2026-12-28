import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AboutPage, { generateMetadata as aboutMetadata } from "@/app/(website)/about/page";
import EquipmentCataloguePage, { generateMetadata as catalogueMetadata } from "@/app/(website)/equipment/page";
import EquipmentDetailPage, { generateMetadata as detailMetadata } from "@/app/(website)/equipment/[slug]/page";
import { PortableTextBody } from "@/components/content/portable-text-body";
import { ContactEnquiryForm } from "@/features/contact/components/contact-enquiry-form";
import { loadContactEquipmentRef } from "@/features/contact/load-contact";
import {
  buildAboutJsonLd,
  resolveAboutClosing,
  resolveAboutGallery,
  resolveAboutStory,
  resolveAboutTeam,
} from "@/features/about/lib/about-page";
import { matchesEquipmentSearch } from "@/features/equipment/lib/catalogue-filters";
import {
  equipmentCategoriesWithCounts,
  resolveCatalogueClosing,
  resolveCatalogueCopy,
  resolveCatalogueHero,
  resolveCatalogueHighlights,
} from "@/features/equipment/lib/catalogue-page";
import { CatalogueBrowser } from "@/features/equipment/sections/catalogue-browser";
import { aboutPageQuery, equipmentCataloguePageQuery } from "@/sanity/queries";
import { aboutPage as aboutPageSchema } from "@/sanity/schemas/documents/aboutPage";
import { equipmentCataloguePage as cataloguePageSchema } from "@/sanity/schemas/documents/equipmentCataloguePage";
import { valueItem as valueItemSchema } from "@/sanity/schemas/objects/valueItem";
import type {
  AboutPageContent,
  ContactPageContent,
  EquipmentCardContent,
  EquipmentCataloguePageContent,
  EquipmentCategorySummary,
  EquipmentDetailContent,
  GalleryItemContent,
  MediaRefContent,
  ServiceCardContent,
} from "@/types/content";

const getEquipmentCataloguePage = vi.fn();
const getEquipment = vi.fn();
const getEquipmentCategories = vi.fn();
const getEquipmentBySlug = vi.fn();
const getAboutPage = vi.fn();

vi.mock("@/sanity/lib/content", () => ({
  getEquipmentCataloguePage: () => getEquipmentCataloguePage(),
  getEquipment: () => getEquipment(),
  getEquipmentCategories: () => getEquipmentCategories(),
  getEquipmentBySlug: (slug: string) => getEquipmentBySlug(slug),
  getAboutPage: () => getAboutPage(),
}));

vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

const notFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  notFound: () => notFound(),
}));

function image(id: string, width = 1200, height = 900, alt: string | undefined = `${id} alt`): MediaRefContent {
  return {
    source: "sanity",
    sanityImage: {
      alt,
      asset: {
        _id: `image-${id}`,
        url: `https://cdn.sanity.io/images/demo/production/${id}-${width}x${height}.jpg`,
        metadata: { dimensions: { width, height } },
      },
    },
  };
}

const lighting: EquipmentCategorySummary = { _id: "c-l", title: "Lighting", slug: "lighting", description: "Uplighting and ambience." };
const accessories: EquipmentCategorySummary = { _id: "c-a", title: "Accessories", slug: "accessories" };
const supplies: EquipmentCategorySummary = { _id: "c-s", title: "Supplies", slug: "supplies" };
const hidden: EquipmentCategorySummary = { _id: "c-h", title: "Hidden", slug: "hidden", visible: false };
const empty: EquipmentCategorySummary = { _id: "c-e", title: "Staging", slug: "staging" };

const poa = { priceOnRequest: true };

const lightingKit: EquipmentCardContent = {
  _id: "e1",
  title: "Event lighting kit",
  slug: "event-lighting-kit",
  shortDescription: "Warm uplighting for receptions.",
  category: lighting,
  featured: true,
  sortOrder: 1,
  pricing: poa,
  mainImage: image("lighting"),
};
const accessoryPack: EquipmentCardContent = {
  _id: "e2",
  title: "Guest accessory pack",
  slug: "guest-accessory-pack",
  shortDescription: "Props for photo moments.",
  category: accessories,
  featured: true,
  sortOrder: 2,
  pricing: poa,
  mainImage: image("accessories"),
};
const consumables: EquipmentCardContent = {
  _id: "e3",
  title: "Print consumables set",
  slug: "print-consumables-set",
  category: supplies,
  sortOrder: 3,
  pricing: poa,
  mainImage: null,
};
const backdrop: EquipmentCardContent = {
  _id: "e4",
  title: "Backdrop support kit",
  slug: "backdrop-support-kit",
  shortDescription: "Frames for backdrops.",
  category: accessories,
  featured: true,
  sortOrder: 4,
  availability: "limited",
  pricing: poa,
  mainImage: image("backdrop"),
};
const allItems = [lightingKit, accessoryPack, consumables, backdrop];

const cataloguePage: EquipmentCataloguePageContent = {
  eyebrow: "Equipment & Supplies",
  heading: "Discover equipment for polished event experiences.",
  headingAccent: "polished event experiences",
  introduction: "Explore lighting, accessories and supplies.",
  heroMedia: image("catalogue-hero", 1152, 864, "Warm event lighting"),
  cta: { label: "Enquire about equipment", href: "/contact/", style: "primary" },
  secondaryCta: { label: "Browse the catalogue", href: "#catalogue", style: "text" },
  highlightsHeading: "Why hire through Mirori",
  highlights: [
    { title: "Enquiry-led", description: "Tell us what you need.", iconKey: "chat" },
    { title: "Pricing confirmed directly", iconKey: "mail" },
  ],
  catalogueEyebrow: "The catalogue",
  catalogueHeading: "Browse equipment and supplies",
  catalogueDescription: "Filter by category or search.",
  searchPlaceholder: "Search lighting, props…",
  emptyStateMessage: "Nothing matches — try another word.",
  closingHeading: "Need something specific?",
  closingDescription: "Tell us about your event.",
  closingCta: { label: "Start an enquiry", href: "/contact/", style: "primary" },
  seo: { metaTitle: "Event Equipment Hire", metaDescription: "Browse Mirori equipment.", canonicalPath: "/equipment/" },
};

const weddingService: ServiceCardContent = {
  _id: "s1",
  title: "Wedding & Event Photography",
  slug: "wedding-event-photography",
  shortDescription: "Natural coverage.",
  heroMedia: image("svc-wedding"),
};

const detail: EquipmentDetailContent = {
  ...lightingKit,
  shortDescription: "Warm uplighting for receptions.",
  description: [
    { _type: "block", _key: "b1", style: "normal", children: [{ _type: "span", _key: "s1", text: "A flexible lighting kit." }], markDefs: [] },
  ],
  additionalImages: [image("lighting-2", 1200, 900, "Lighting detail")],
  features: [{ title: "Colour control", description: "Match your palette.", iconKey: "lighting" }],
  specifications: [{ label: "Units", value: "8 uplighters" }],
  includedAccessories: ["Remote control"],
  usageNotes: "Requires a nearby power socket.",
  eventSuitability: [{ title: "Weddings", description: "Receptions and first dances." }],
  relatedEquipment: [
    accessoryPack,
    { ...backdrop, availability: "unavailable" },
    { ...lightingKit },
  ],
  relatedServices: [weddingService],
  enquiryCtaLabel: "Enquire about this kit",
};

const fullAbout: AboutPageContent = {
  eyebrow: "Our story",
  heading: "Celebrations crafted with care.",
  headingAccent: "crafted with care",
  intro: "Mirori creates premium celebration experiences.",
  heroMedia: image("about-hero", 1152, 864, "Newlywed couple portrait at golden hour"),
  cta: { label: "Get a Quote", href: "/contact/", style: "primary" },
  secondaryCta: { label: "View Gallery", href: "/gallery/", style: "secondary" },
  storyEyebrow: "Why we started",
  storyHeading: "Why Mirori exists",
  brandStory: [
    { _type: "block", _key: "p1", style: "normal", markDefs: [], children: [{ _type: "span", _key: "x", text: "We believe every celebration deserves care." }] },
  ],
  storyMedia: image("story", 864, 1152, "Celebration detail"),
  highlightedStatement: "Every detail should feel effortless.",
  missionHeading: "Mission",
  mission: "Deliver joyful, polished experiences.",
  visionHeading: "Vision",
  vision: "Be the trusted name for premium celebrations.",
  valuesHeading: "What guides us",
  values: [
    { title: "Premium quality", description: "Polished equipment.", iconKey: "sparkle" },
    { title: "Guest-first energy", description: "Built around guests." },
    { title: "Clear communication", description: "Straightforward planning.", iconKey: "chat" },
  ],
  approachHeading: "How we work with you",
  approachDescription: "A simple process.",
  approachSteps: [
    { title: "Share your plans", description: "Tell us about the event." },
    { title: "Shape the experience", description: "We tailor the setup." },
    { title: "Celebrate", description: "We look after the details." },
  ],
  teamMembers: [],
  servicesHeading: "Signature experiences",
  servicesDescription: "Explore what Mirori offers.",
  featuredServices: [weddingService],
  galleryHeading: "Atmosphere in focus",
  galleryDescription: "Moments from recent celebrations.",
  featuredGallery: [
    { _id: "g1", title: "First dance", media: image("g1") },
    null,
    { _id: "g2", title: "Booth fun", media: image("g2") },
    { _id: "g3", title: "No image", media: null },
  ] as Array<GalleryItemContent | null>,
  closingHeading: "Ready to plan your celebration?",
  closingDescription: "Tell us about your date.",
  closingCta: { label: "Get a Quote", href: "/contact/", style: "primary" },
  closingSecondaryCta: { label: "View Reviews", href: "/reviews/", style: "secondary" },
  seo: { metaTitle: "About Mirori", metaDescription: "Meet Mirori.", canonicalPath: "/about/" },
};

function jsonLdBlocks(container: HTMLElement): Array<Record<string, unknown>> {
  return Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map((node) =>
    JSON.parse(node.textContent ?? "{}"),
  );
}

function cardTitles(): string[] {
  return within(document.getElementById("catalogue")!)
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent ?? "");
}

beforeEach(() => {
  getEquipmentCataloguePage.mockResolvedValue(cataloguePage);
  getEquipment.mockResolvedValue(allItems);
  getEquipmentCategories.mockResolvedValue([lighting, accessories, supplies, hidden, empty]);
  getEquipmentBySlug.mockImplementation(async (slug: string) => (slug === detail.slug ? detail : null));
  getAboutPage.mockResolvedValue(fullAbout);
  notFound.mockClear();
});

afterEach(() => {
  cleanup();
});

describe("Equipment catalogue page", () => {
  it("renders the CMS hero, highlights, catalogue and closing banner with one H1", async () => {
    const { container } = render(await EquipmentCataloguePage());

    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent("Discover equipment for polished event experiences.");
    expect(h1[0]!.querySelector("em")).toHaveTextContent("polished event experiences");

    expect(screen.getByRole("heading", { level: 2, name: "Why hire through Mirori" })).toBeInTheDocument();
    expect(screen.getByText("Enquiry-led")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Browse equipment and supplies" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Need something specific?" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start an enquiry/ })).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.getByRole("link", { name: "Browse the catalogue" })).toHaveAttribute("href", "#catalogue");
    expect(document.getElementById("catalogue")).not.toBeNull();

    const types = jsonLdBlocks(container).map((entry) => entry["@type"]);
    expect(types).toEqual(["BreadcrumbList", "CollectionPage"]);
    for (const entry of jsonLdBlocks(container)) {
      expect(entry).not.toHaveProperty("offers");
      expect(entry).not.toHaveProperty("aggregateRating");
    }
  });

  it("shows every item with Price on request, detail links and contact enquiry links", async () => {
    render(await EquipmentCataloguePage());

    expect(cardTitles()).toEqual([
      "Event lighting kit",
      "Guest accessory pack",
      "Backdrop support kit",
      "Print consumables set",
    ]);
    expect(screen.getAllByText("Price on request")).toHaveLength(4);
    expect(screen.getByRole("link", { name: "View details for Event lighting kit" })).toHaveAttribute("href", expect.stringMatching(/^\/equipment\/event-lighting-kit\/?$/));
    expect(screen.getByRole("link", { name: "Enquire about Guest accessory pack" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/contact\/?\?item=guest-accessory-pack$/),
    );
    expect(screen.queryByText(/add to cart|checkout|buy now/i)).toBeNull();
  });

  it("shows a fallback tile for an item without an image", async () => {
    render(await EquipmentCataloguePage());
    const card = screen.getByRole("link", { name: "Print consumables set" }).closest("article")!;
    expect(within(card).getByText("Image coming soon")).toBeInTheDocument();
    expect(card.querySelector("img")).toBeNull();
  });

  it("lists only visible categories that contain items, with counts", async () => {
    render(await EquipmentCataloguePage());
    const filters = screen.getByRole("group", { name: "Filter equipment by category" });
    const names = within(filters).getAllByRole("button").map((button) => button.textContent);
    expect(names).toEqual(["All items(4 items)", "Lighting(1 items)", "Accessories(2 items)", "Supplies(1 items)"]);
  });

  it("renders safe fallbacks when the CMS returns nothing", async () => {
    getEquipmentCataloguePage.mockResolvedValue(null);
    getEquipment.mockResolvedValue(null);
    getEquipmentCategories.mockResolvedValue(null);
    render(await EquipmentCataloguePage());

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Equipment & Supplies");
    expect(screen.getByRole("link", { name: /Enquire about equipment/ })).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.queryByRole("group", { name: "Filter equipment by category" })).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(/Catalogue items will appear here/);
    expect(screen.queryByRole("heading", { name: "Why hire through Mirori" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Need something specific?" })).toBeNull();
  });

  it("builds metadata from CMS SEO with canonical and Open Graph image", async () => {
    const metadata = await catalogueMetadata();
    expect(String((metadata.title as { absolute?: string })?.absolute ?? metadata.title)).toContain("Event Equipment Hire");
    expect(metadata.description).toBe("Browse Mirori equipment.");
    expect(String(metadata.alternates?.canonical)).toMatch(/\/equipment\/?$/);
    expect(JSON.stringify(metadata.openGraph?.images)).toContain("catalogue-hero-1152x864.jpg");
  });
});

describe("Equipment catalogue browser", () => {
  const copy = resolveCatalogueCopy(cataloguePage);
  const categories = equipmentCategoriesWithCounts([lighting, accessories, supplies], allItems);

  function renderBrowser(items = allItems) {
    return render(<CatalogueBrowser items={items} categories={categories} copy={copy} anchorId="catalogue" />);
  }

  it("filters by category with a pressed state, description and accurate count", () => {
    renderBrowser();
    const filters = screen.getByRole("group", { name: "Filter equipment by category" });
    const button = within(filters).getByRole("button", { name: /^Accessories/ });
    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(cardTitles()).toEqual(["Guest accessory pack", "Backdrop support kit"]);
    expect(screen.getByText("2 of 4 items in Accessories")).toBeInTheDocument();

    fireEvent.click(within(filters).getByRole("button", { name: /^Lighting/ }));
    expect(screen.getByText("Uplighting and ambience.")).toBeInTheDocument();
  });

  it("searches word by word and shows an empty state with a reset", () => {
    renderBrowser();
    const search = screen.getByRole("searchbox", { name: "Search equipment" });
    expect(search).toHaveAttribute("placeholder", "Search lighting, props…");

    fireEvent.change(search, { target: { value: "lighting kit" } });
    expect(cardTitles()).toEqual(["Event lighting kit"]);
    expect(screen.getByText("1 of 4 items matching “lighting kit”")).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "trampoline" } });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Nothing matches — try another word.");
    fireEvent.click(within(status).getByRole("button", { name: "Show all equipment" }));
    expect(cardTitles()).toHaveLength(4);
    expect(search).toHaveValue("");
  });

  it("clears filters from the results bar", () => {
    renderBrowser();
    fireEvent.click(screen.getByRole("button", { name: /^Supplies/ }));
    expect(cardTitles()).toEqual(["Print consumables set"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(cardTitles()).toHaveLength(4);
    expect(screen.getByText("Showing all 4 items")).toBeInTheDocument();
  });

  it("sorts by name and hides price sorting when no fixed prices exist", () => {
    renderBrowser();
    const sort = screen.getByRole("combobox", { name: "Sort" });
    expect(within(sort).queryByRole("option", { name: /Price/ })).toBeNull();

    fireEvent.change(sort, { target: { value: "name-desc" } });
    expect(cardTitles()).toEqual([
      "Print consumables set",
      "Guest accessory pack",
      "Event lighting kit",
      "Backdrop support kit",
    ]);
  });

  it("offers price sorting when fixed prices exist, keeping price-on-request items last", () => {
    const priced = [
      { ...lightingKit, pricing: { price: 300, currency: "GBP" } },
      { ...accessoryPack, pricing: { price: 120, currency: "GBP" } },
      consumables,
    ];
    renderBrowser(priced);
    const sort = screen.getByRole("combobox", { name: "Sort" });
    fireEvent.change(sort, { target: { value: "price-asc" } });
    expect(cardTitles()).toEqual(["Guest accessory pack", "Event lighting kit", "Print consumables set"]);
    expect(screen.getByText("£120")).toBeInTheDocument();
  });

  it("matches search terms across title, description and category", () => {
    expect(matchesEquipmentSearch(lightingKit, "receptions warm")).toBe(true);
    expect(matchesEquipmentSearch(backdrop, "accessories frames")).toBe(true);
    expect(matchesEquipmentSearch(backdrop, "frames lighting")).toBe(false);
    expect(matchesEquipmentSearch(backdrop, "   ")).toBe(true);
  });
});

describe("Equipment catalogue resolvers", () => {
  it("falls back to safe defaults when optional CMS fields are empty", () => {
    const hero = resolveCatalogueHero({});
    expect(hero.heading).toBe("Equipment & Supplies");
    expect(hero.primaryCta.href).toBe("/contact/");
    expect(hero.secondaryCta).toBeNull();
    expect(resolveCatalogueHighlights({ highlights: [{ title: "  " }] })).toBeNull();
    expect(resolveCatalogueClosing({ closingDescription: "No heading" })).toBeNull();
    expect(resolveCatalogueClosing({ closingHeading: "Talk to us", cta: { label: "Ask", href: "/contact/" } })?.cta.label).toBe("Ask");
  });

  it("drops a CTA without a destination", () => {
    expect(resolveCatalogueHero({ cta: { label: "Enquire", href: " " } }).primaryCta.label).toBe("Enquire about equipment");
  });
});

describe("Equipment detail page", () => {
  const params = Promise.resolve({ slug: "event-lighting-kit" });

  it("renders the item, enquiry context, specs and related content", async () => {
    const { container } = render(await EquipmentDetailPage({ params }));

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Event lighting kit");
    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Equipment" })).toHaveAttribute("href", expect.stringMatching(/^\/equipment\/?$/));
    expect(within(breadcrumb).getByText("Event lighting kit")).toHaveAttribute("aria-current", "page");

    const enquiries = screen.getAllByRole("link", { name: /Enquire about this kit/ });
    expect(enquiries.length).toBeGreaterThanOrEqual(2);
    for (const link of enquiries) expect(link).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?\?item=event-lighting-kit$/));

    expect(screen.getAllByText("Price on request").length).toBeGreaterThan(0);
    expect(screen.getByText("A flexible lighting kit.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Key features" })).toBeInTheDocument();
    expect(screen.getByText("Colour control")).toBeInTheDocument();
    expect(screen.getByText("8 uplighters")).toBeInTheDocument();
    expect(screen.getByText("Remote control")).toBeInTheDocument();
    expect(screen.getByText("Requires a nearby power socket.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Event suitability" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Wedding & Event Photography/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/experiences\/wedding-event-photography\/?$/),
    );

    const related = screen.getByRole("region", { name: "Related equipment" });
    expect(within(related).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Guest accessory pack"]);

    const jsonLd = jsonLdBlocks(container);
    expect(jsonLd.map((entry) => entry["@type"])).toEqual(["Product", "BreadcrumbList"]);
    expect(jsonLd[0]).not.toHaveProperty("aggregateRating");
    expect(jsonLd[0]).not.toHaveProperty("offers");
  });

  it("shows the price beside the title, with its unit and note", async () => {
    getEquipmentBySlug.mockResolvedValue({
      _id: "p",
      title: "Priced item",
      slug: "priced-item",
      unit: "per day",
      pricing: { priceOnRequest: false, price: 85, currency: "GBP", pricingExplanation: "Includes delivery." },
    });
    const { container } = render(await EquipmentDetailPage({ params: Promise.resolve({ slug: "priced-item" }) }));

    expect(screen.getAllByText("£85")).toHaveLength(2);
    expect(screen.getAllByText("per day")).toHaveLength(2);
    expect(screen.getByText("Includes delivery.")).toBeInTheDocument();
    expect(screen.queryByText("Price on request")).toBeNull();
    expect(jsonLdBlocks(container)[0]).toMatchObject({ offers: { price: 85, priceCurrency: "GBP" } });
  });

  it("uses the CMS alt text and steps through gallery images", async () => {
    render(await EquipmentDetailPage({ params }));
    const carousel = screen.getByRole("group", { name: "Event lighting kit images" });
    expect(within(carousel).getByRole("img", { name: "lighting alt" })).toBeInTheDocument();
    expect(screen.getByText("Image 1 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByText("Image 2 of 2")).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "Event lighting kit images" })).getByRole("img", { name: "Lighting detail" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show image 1 of 2" }));
    expect(screen.getByText("Image 1 of 2")).toBeInTheDocument();
  });

  it("renders a minimal item without empty sections", async () => {
    getEquipmentBySlug.mockResolvedValue({ _id: "m", title: "Minimal item", slug: "minimal-item" });
    render(await EquipmentDetailPage({ params: Promise.resolve({ slug: "minimal-item" }) }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Minimal item");
    expect(screen.getAllByText("Price on request").length).toBeGreaterThan(0);
    expect(screen.getByText("Image coming soon")).toBeInTheDocument();
    for (const heading of ["Overview", "Key features", "Specifications", "Included accessories", "Usage notes", "Event suitability", "Related equipment"]) {
      expect(screen.queryByRole("heading", { name: heading })).toBeNull();
    }
    for (const link of screen.getAllByRole("link", { name: /Enquire about this item/ })) {
      expect(link).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?\?item=minimal-item$/));
    }
  });

  it("returns not found for an unknown slug", async () => {
    await expect(EquipmentDetailPage({ params: Promise.resolve({ slug: "missing" }) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("builds metadata with the item canonical path and image", async () => {
    const metadata = await detailMetadata({ params });
    expect(String(metadata.alternates?.canonical)).toMatch(/\/equipment\/event-lighting-kit\/?$/);
    expect(metadata.description).toBe("Warm uplighting for receptions.");
    expect(JSON.stringify(metadata.openGraph?.images)).toContain("lighting-1200x900.jpg");
  });
});

describe("Equipment enquiry context on the contact page", () => {
  it("resolves the ?item= slug to the item and preselects it on the form", async () => {
    const ref = await loadContactEquipmentRef("event-lighting-kit");
    expect(ref).toEqual({ title: "Event lighting kit", slug: "event-lighting-kit" });
    expect(await loadContactEquipmentRef("missing")).toBeNull();

    render(<ContactEnquiryForm page={{} as ContactPageContent} equipmentItem={ref} />);
    expect(screen.getByText(/Enquiring about equipment:/)).toHaveTextContent("Enquiring about equipment: Event lighting kit");
  });
});

describe("About page", () => {
  it("renders every CMS section with one H1 and no team section when there are no members", async () => {
    const { container } = render(await AboutPage());

    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent("Celebrations crafted with care.");
    expect(h1[0]!.querySelector("em")).toHaveTextContent("crafted with care");

    expect(screen.getByRole("heading", { level: 2, name: "Why Mirori exists" })).toBeInTheDocument();
    expect(screen.getByText("Why we started")).toBeInTheDocument();
    expect(screen.getByText("We believe every celebration deserves care.")).toBeInTheDocument();
    expect(screen.getByText("Every detail should feel effortless.")).toBeInTheDocument();
    expect(screen.getByText("Deliver joyful, polished experiences.")).toBeInTheDocument();
    expect(screen.getByText("Be the trusted name for premium celebrations.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "What guides us" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Guest-first energy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "How we work with you" })).toBeInTheDocument();
    expect(screen.getByText("A simple process.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Signature experiences" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Atmosphere in focus" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /team/i })).toBeNull();

    const galleryLinks = screen.getAllByRole("link").filter((link) => /^\/gallery\/?$/.test(link.getAttribute("href") ?? ""));
    expect(galleryLinks.map((link) => link.textContent?.trim())).toEqual(
      expect.arrayContaining(["First dance", "Booth fun", "View full gallery"]),
    );
    expect(screen.queryByText("No image")).toBeNull();

    expect(screen.getByRole("heading", { level: 2, name: "Ready to plan your celebration?" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Reviews" })).toHaveAttribute("href", expect.stringMatching(/^\/reviews\/?$/));

    const jsonLd = jsonLdBlocks(container);
    expect(jsonLd.map((entry) => entry["@type"])).toEqual(["AboutPage", "BreadcrumbList"]);
    expect(jsonLd[0]).not.toHaveProperty("aggregateRating");
    expect((jsonLd[0]!.about as Record<string, unknown>)["@type"]).toBe("Organization");
  });

  it("prioritises only the hero image and gives every content image alt text", async () => {
    const { container } = render(await AboutPage());
    const images = Array.from(container.querySelectorAll("img"));
    const eager = images.filter((img) => img.getAttribute("loading") !== "lazy");
    expect(eager).toHaveLength(1);
    expect(eager[0]).toHaveAttribute("alt", "Newlywed couple portrait at golden hour");
  });

  it("shows the team only when real members exist", async () => {
    getAboutPage.mockResolvedValue({
      ...fullAbout,
      teamHeading: "The people behind Mirori",
      teamMembers: [{ name: "Alex Morgan", role: "Founder" }],
    });
    render(await AboutPage());
    expect(screen.getByRole("heading", { level: 2, name: "The people behind Mirori" })).toBeInTheDocument();
    expect(screen.getByText("AM")).toBeInTheDocument();
    expect(resolveAboutTeam({ teamMembers: [{ name: "  " }] })).toBeNull();
  });

  it("hides empty sections and never shows CMS placeholder text", async () => {
    getAboutPage.mockResolvedValue({ heading: "About Mirori" });
    render(await AboutPage());

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("About Mirori");
    expect(screen.getByRole("link", { name: /Get a Quote/ })).toHaveAttribute("href", expect.stringMatching(/^\/contact\/?$/));
    expect(screen.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
    expect(screen.queryByText(/will appear here once published/)).toBeNull();
  });

  it("renders the fallback when the About document is missing", async () => {
    getAboutPage.mockResolvedValue(null);
    render(await AboutPage());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("About Mirori");
  });

  it("builds metadata from CMS SEO", async () => {
    const metadata = await aboutMetadata();
    expect(String((metadata.title as { absolute?: string })?.absolute ?? metadata.title)).toContain("About Mirori");
    expect(metadata.description).toBe("Meet Mirori.");
    expect(String(metadata.alternates?.canonical)).toMatch(/\/about\/?$/);
    expect(JSON.stringify(metadata.openGraph?.images)).toContain("about-hero-1152x864.jpg");
  });
});

describe("About resolvers", () => {
  it("drops gallery items without an image and uses video posters", () => {
    const gallery = resolveAboutGallery({
      featuredGallery: [
        null,
        { _id: "a", media: null },
        { _id: "v", media: { source: "r2", r2: { publicUrl: "https://media.mirori.co.uk/v.mp4", mediaType: "video" } } as unknown as MediaRefContent, posterImage: image("poster") },
      ],
    });
    expect(gallery?.tiles.map((tile) => tile.item._id)).toEqual(["v"]);
    expect(resolveAboutGallery({ featuredGallery: [null] })).toBeNull();
  });

  it("falls back to the contact CTA when the closing CTA is missing", () => {
    const closing = resolveAboutClosing({ closingHeading: "Talk to us" });
    expect(closing?.cta).toMatchObject({ label: "Get a Quote", href: "/contact/" });
    expect(resolveAboutClosing({})).toBeNull();
    expect(resolveAboutStory({})).toBeNull();
  });

  it("emits AboutPage structured data without fabricated claims", () => {
    const [aboutPage, breadcrumbs] = buildAboutJsonLd(fullAbout);
    expect(aboutPage).toMatchObject({ "@type": "AboutPage", name: "Celebrations crafted with care.", description: "Meet Mirori." });
    expect(aboutPage).not.toHaveProperty("aggregateRating");
    expect(aboutPage).not.toHaveProperty("foundingDate");
    expect((breadcrumbs!.itemListElement as unknown[]).length).toBe(2);
  });
});

describe("Portable Text body", () => {
  it("renders headings, lists and only safe links", () => {
    render(
      <PortableTextBody
        value={[
          { _type: "block", _key: "h", style: "h2", markDefs: [], children: [{ _type: "span", _key: "a", text: "Our roots" }] },
          {
            _type: "block",
            _key: "p",
            style: "normal",
            markDefs: [
              { _key: "safe", _type: "link", href: "/gallery/" },
              { _key: "bad", _type: "link", href: "javascript:alert(1)" },
            ],
            children: [
              { _type: "span", _key: "b", text: "See the gallery", marks: ["safe"] },
              { _type: "span", _key: "c", text: " or this", marks: ["bad"] },
            ],
          },
          { _type: "block", _key: "l", style: "normal", listItem: "bullet", level: 1, markDefs: [], children: [{ _type: "span", _key: "d", text: "Point one" }] },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Our roots" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See the gallery" })).toHaveAttribute("href", expect.stringMatching(/^\/gallery\/?$/));
    expect(screen.queryByRole("link", { name: /or this/ })).toBeNull();
    expect(screen.getByRole("listitem")).toHaveTextContent("Point one");
  });
});

describe("Schemas and queries", () => {
  function fieldNames(schema: { fields?: Array<{ name: string }> }): string[] {
    return (schema.fields ?? []).map((field) => field.name);
  }

  it("exposes the editable catalogue page fields", () => {
    expect(fieldNames(cataloguePageSchema as never)).toEqual(
      expect.arrayContaining([
        "headingAccent",
        "secondaryCta",
        "highlights",
        "catalogueHeading",
        "searchPlaceholder",
        "emptyStateMessage",
        "closingHeading",
        "closingCta",
        "seo",
      ]),
    );
    for (const field of ["headingAccent", "secondaryCta", "highlights", "closingHeading", "closingCta", "searchPlaceholder"]) {
      expect(equipmentCataloguePageQuery).toContain(field);
    }
  });

  it("exposes the editable About fields and only approved gallery items", () => {
    expect(fieldNames(aboutPageSchema as never)).toEqual(
      expect.arrayContaining(["headingAccent", "storyEyebrow", "valuesHeading", "valuesDescription", "galleryDescription", "teamMembers"]),
    );
    const gallery = (aboutPageSchema as never as { fields: Array<{ name: string; of?: Array<{ options?: { filter?: string } }> }> }).fields.find(
      (field) => field.name === "featuredGallery",
    );
    expect(gallery?.of?.[0]?.options?.filter).toContain("approved");
    expect(aboutPageQuery).toContain('featuredGallery[@->approvalStatus == "approved"]');
    expect(aboutPageQuery).toContain("iconKey");
    expect(fieldNames(valueItemSchema as never)).toContain("iconKey");
  });
});
