import { cleanup, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  resolveBreadcrumbLabel,
  resolveEquipmentShowcase,
  resolveExperienceGallery,
  resolveExperienceHero,
  resolveRelatedExperiences,
} from "@/features/services/lib/experience-page";
import { buildServiceBreadcrumbJsonLd } from "@/features/services/lib/service-json-ld";
import { ExperienceIcon } from "@/features/services/sections/experience/experience-icon";
import { ServiceExperienceTemplate } from "@/features/services/templates/service-experience-template";
import { DEFAULT_SERVICE_INTERESTS } from "@/lib/enquiries/form-options";
import { DEFAULT_ENQUIRY_ALLOWLISTS } from "@/lib/validation/enquiry";
import { serviceBySlugQuery } from "@/sanity/queries";
import { service as serviceSchema } from "@/sanity/schemas/documents/service";
import { EXPERIENCE_ICON_OPTIONS } from "@/sanity/schemas/objects/experienceIconOptions";
import type {
  EquipmentCardContent,
  GalleryItemContent,
  MediaRefContent,
  ServiceCardContent,
  ServiceDetailContent,
} from "@/types/content";

const loadServicePageData = vi.fn();
vi.mock("@/features/services/load-service", () => ({
  loadServicePageData: (slug: string) => loadServicePageData(slug),
  listServiceSlugsForStaticParams: async () => [
    "360-photo-booth-hire",
    "ai-photo-booth-hire",
    "wedding-event-photography",
    "event-equipment-supplies",
  ],
}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

afterEach(() => cleanup());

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

function card(id: string, slug: string, title: string): ServiceCardContent {
  return { _id: id, slug, title, shortDescription: `${title} in short.`, homepagePanelImage: media(id, `${title} panel`) };
}

function equipment(slug: string, title: string, category: string, extra: Partial<EquipmentCardContent> = {}) {
  return {
    _id: `equipment-item-${slug}`,
    slug,
    title,
    shortDescription: `${title} description.`,
    availability: "available",
    category: { _id: `equipment-category-${category}`, title: category[0]!.toUpperCase() + category.slice(1), slug: category },
    mainImage: media(slug, `${title} photo`),
    ...extra,
  } satisfies EquipmentCardContent;
}

const paragraph = (key: string, text: string) => ({
  _type: "block",
  _key: key,
  style: "normal",
  children: [{ _type: "span", _key: `${key}s`, text }],
});

const steps = (titles: string[]) =>
  titles.map((title, index) => ({ title, description: `${title} detail.`, stepNumber: index + 1 }));

const related360 = card("service-360-photo-booth-hire", "360-photo-booth-hire", "360 Photo Booth Hire");
const relatedAi = card("service-ai-photo-booth-hire", "ai-photo-booth-hire", "AI Photo Booth Hire");
const relatedWedding = card("service-wedding-event-photography", "wedding-event-photography", "Wedding and Events Photography and Video");
const relatedEquipment = card("service-event-equipment-supplies", "event-equipment-supplies", "Events - Exhibitions - Occasions Hire Equipment");

const aiService: ServiceDetailContent = {
  _id: "service-ai-photo-booth-hire",
  title: "AI Photo Booth Hire",
  slug: "ai-photo-booth-hire",
  pageLayout: "experience",
  breadcrumbLabel: "AI Photo Booth Hire",
  eyebrow: "AI PHOTO EXPERIENCES",
  heroHeading: "A Little Imagination. A Lot of Magic.",
  heroHeadingAccent: "Magic",
  heroDescription: "Give your guests a photo moment with a creative twist.",
  heroMedia: media("ai-hero", "Event guests enjoying an interactive photo booth experience."),
  cta: { label: "Enquire Now", href: "/contact/?service=ai-photo-booth-hire", style: "primary" },
  secondaryCta: { label: "Explore the Experience", href: "#experience", style: "text" },
  benefits: [
    { title: "Creative AI photos", iconKey: "magic" },
    { title: "Interactive entertainment", iconKey: "team" },
    { title: "Memorable keepsakes", iconKey: "gift" },
    { title: "Made for every occasion", iconKey: "calendar" },
  ],
  introHeading: "Where creativity meets celebration.",
  introHeadingAccent: "creativity",
  introSubheading: "An interactive photo moment with a creative twist.",
  introMedia: media("ai-intro", "Sleek white AI photo booth at an event"),
  description: [paragraph("a", "Each portrait becomes the starting point for a creative image.")],
  features: [{ title: "Creative guest portraits", iconKey: "magic" }],
  howItWorks: steps([
    "Choose Your Experience",
    "Step Into the Spotlight",
    "Discover Your AI Creation",
    "Share the Moment",
  ]),
  galleryHeading: "Moments made magical.",
  galleryDescription: "A glimpse of the AI photo booth experience in action.",
  gallery: [galleryItem("g-ai-interactive", "Interactive booth"), galleryItem("g-ai-pending", "Pending", "pending")],
  relatedGallery: [galleryItem("g-ai-party", "Party portraits")],
  relatedServices: [related360, relatedWedding, relatedEquipment],
  enquiryHeading: "Ready to add a little magic to your event?",
  enquiryDescription: "Tell us about your celebration.",
  enquiryCta: { label: "Enquire Now", href: "/contact/?service=ai-photo-booth-hire" },
  seo: {
    metaTitle: "AI Photo Booth Hire UK | Creative Event Photo Experiences",
    metaDescription:
      "Discover AI photo booth hire from Mirori. Add a creative, interactive photo experience to weddings, parties and events across the UK.",
    canonicalPath: "/experiences/ai-photo-booth-hire/",
  },
};

const weddingService: ServiceDetailContent = {
  _id: "service-wedding-event-photography",
  title: "Wedding and Events Photography and Video",
  slug: "wedding-event-photography",
  pageLayout: "experience",
  breadcrumbLabel: "Wedding and Events Photography and Video",
  eyebrow: "WEDDING & EVENT PHOTOGRAPHY",
  heroHeading: "Every Moment Deserves to Be Remembered.",
  heroHeadingAccent: "Remembered",
  heroDescription: "From the first look to the last dance.",
  heroMedia: media("wedding-hero", "Bride and groom walking hand in hand along a garden pathway."),
  cta: { label: "Enquire About Your Event", href: "/contact/?service=wedding-event-photography" },
  secondaryCta: { label: "Explore Our Photography", href: "#experience", style: "text" },
  benefits: [
    { title: "Meaningful moments captured", iconKey: "heart" },
    { title: "Wedding & event coverage", iconKey: "calendar" },
    { title: "Polished presentation", iconKey: "image" },
    { title: "Memories to revisit", iconKey: "video" },
  ],
  introHeading: "Your story, beautifully told.",
  introHeadingAccent: "beautifully told",
  introSubheading: "Photography and film shaped around your celebration.",
  description: [paragraph("a", "The moments that matter most are rarely the ones you plan.")],
  features: [{ title: "Wedding coverage", iconKey: "wedding" }],
  howItWorks: steps([
    "Tell Us About Your Event",
    "Discuss Your Photography Needs",
    "Plan Your Coverage",
    "Capture the Moments",
  ]),
  galleryHeading: "Moments worth keeping.",
  gallery: [galleryItem("g-wedding-garden", "Wedding couple in the garden"), galleryItem("g-sparkler", "Sparkler send-off")],
  relatedGallery: [],
  relatedServices: [relatedAi, related360, relatedEquipment],
  enquiryHeading: "Let’s capture your celebration.",
  enquiryCta: { label: "Enquire About Your Event", href: "/contact/?service=wedding-event-photography" },
  seo: {
    metaTitle: "Wedding and Events Photography and Video UK",
    metaDescription:
      "Capture the moments that matter with Mirori's wedding and event photography and video services. Enquire about coverage for your special occasion.",
    canonicalPath: "/experiences/wedding-event-photography/",
  },
};

const equipmentService: ServiceDetailContent = {
  _id: "service-event-equipment-supplies",
  title: "Events - Exhibitions - Occasions Hire Equipment",
  slug: "event-equipment-supplies",
  pageLayout: "experience",
  breadcrumbLabel: "Events - Exhibitions - Occasions Hire Equipment",
  eyebrow: "EVENT EQUIPMENT & SUPPLIES",
  heroHeading: "Everything You Need to Bring Your Event to Life.",
  heroHeadingAccent: "to Life",
  heroDescription: "From event lighting and backdrop support to guest accessories.",
  heroMedia: media("equipment-hero", "Elegant floral event backdrop with professional lighting stands."),
  cta: { label: "Enquire About Equipment", href: "/contact/?service=event-equipment-supplies" },
  secondaryCta: { label: "Explore the Equipment", href: "#equipment", style: "text" },
  benefits: [{ title: "Event-focused selection", iconKey: "lighting" }],
  introHeading: "The finishing touches for every setup.",
  introHeadingAccent: "finishing touches",
  description: [paragraph("a", "A great event is built on the details.")],
  features: [{ title: "Lighting essentials", iconKey: "lighting" }],
  equipmentHeading: "Explore the catalogue.",
  equipmentDescription: "A selection from Mirori’s equipment catalogue.",
  relatedEquipment: [
    equipment("event-lighting-kit", "Event lighting kit", "lighting"),
    equipment("guest-accessory-pack", "Guest accessory pack", "accessories"),
    equipment("retired-kit", "Retired kit", "lighting", { availability: "unavailable" }),
    null as unknown as EquipmentCardContent,
    equipment("print-consumables-set", "Print consumables set", "supplies"),
  ],
  howItWorks: steps([
    "Explore the Equipment",
    "Tell Us About Your Event",
    "Discuss Your Requirements",
    "Make Your Enquiry",
  ]),
  galleryHeading: "Setups that set the scene.",
  gallery: [galleryItem("g-floral", "Floral backdrop"), galleryItem("g-lighting", "Celebration lighting")],
  relatedServices: [related360, relatedAi, relatedWedding],
  enquiryHeading: "Tell us what your event needs.",
  enquiryCta: { label: "Enquire About Equipment", href: "/contact/?service=event-equipment-supplies" },
  seo: {
    metaTitle: "Events - Exhibitions - Occasions Hire Equipment UK",
    metaDescription:
      "Explore event equipment and supplies from Mirori. Discover options for your event setup and enquire about your requirements.",
    canonicalPath: "/experiences/event-equipment-supplies/",
  },
};

const cases = [
  {
    service: aiService,
    breadcrumb: "AI Photo Booth Hire",
    accent: "Magic",
    primary: "Enquire Now",
    benefits: ["Creative AI photos", "Interactive entertainment", "Memorable keepsakes", "Made for every occasion"],
    gallery: ["g-ai-interactive", "g-ai-party"],
    related: ["360 Photo Booth Hire", "Wedding and Events Photography and Video", "Events - Exhibitions - Occasions Hire Equipment"],
    title: "AI Photo Booth Hire UK | Creative Event Photo Experiences | Mirori",
  },
  {
    service: weddingService,
    breadcrumb: "Wedding and Events Photography and Video",
    accent: "Remembered",
    primary: "Enquire About Your Event",
    benefits: ["Meaningful moments captured", "Wedding & event coverage", "Polished presentation", "Memories to revisit"],
    gallery: ["g-wedding-garden", "g-sparkler"],
    related: ["AI Photo Booth Hire", "360 Photo Booth Hire", "Events - Exhibitions - Occasions Hire Equipment"],
    title: "Wedding and Events Photography and Video UK | Mirori",
  },
  {
    service: equipmentService,
    breadcrumb: "Events - Exhibitions - Occasions Hire Equipment",
    accent: "to Life",
    primary: "Enquire About Equipment",
    benefits: ["Event-focused selection"],
    gallery: ["g-floral", "g-lighting"],
    related: ["360 Photo Booth Hire", "AI Photo Booth Hire", "Wedding and Events Photography and Video"],
    title: "Events - Exhibitions - Occasions Hire Equipment UK | Mirori",
  },
];

describe.each(cases)("$service.slug experience page", (expected) => {
  const { service } = expected;

  it("renders its own hero, breadcrumb and enquiry CTAs", () => {
    render(<ServiceExperienceTemplate service={service} />);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(service.heroHeading!);
    expect(within(h1s[0]!).getByText(expected.accent).tagName).toBe("EM");
    expect(screen.getByText(service.eyebrow!)).toBeInTheDocument();

    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(breadcrumb).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(breadcrumb).getByRole("link", { name: "Experiences" })).toHaveAttribute("href", "/#experiences");
    expect(within(breadcrumb).getByText(expected.breadcrumb)).toHaveAttribute("aria-current", "page");

    const enquiries = screen.getAllByRole("link", { name: new RegExp(expected.primary) });
    expect(enquiries.length).toBeGreaterThanOrEqual(2);
    for (const link of enquiries) {
      expect(link).toHaveAttribute("href", `/contact?service=${service.slug}`);
    }
    expect(screen.getByRole("link", { name: service.secondaryCta!.label })).toHaveAttribute(
      "href",
      service.secondaryCta!.href,
    );
  });

  it("uses the service's own hero image as the only eagerly loaded image", () => {
    const { container } = render(<ServiceExperienceTemplate service={service} />);
    const images = [...container.querySelectorAll("img")];
    const hero = images.find((img) => img.alt === service.heroMedia!.sanityImage!.alt)!;
    expect(hero).toBeDefined();
    expect(hero.getAttribute("loading")).not.toBe("lazy");
    for (const img of images.filter((image) => image !== hero)) {
      expect(img.getAttribute("loading")).toBe("lazy");
      expect(img.getAttribute("alt")?.trim()).toBeTruthy();
    }
  });

  it("renders service-specific benefits, introduction and ordered steps", () => {
    const { container } = render(<ServiceExperienceTemplate service={service} />);
    const benefits = container.querySelector("#experience-benefits-heading")!.closest("section")!;
    expect(within(benefits).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      expected.benefits,
    );

    expect(screen.getByRole("heading", { level: 2, name: service.introHeading! })).toBeInTheDocument();
    expect(screen.getByText(service.introHeadingAccent!).tagName).toBe("EM");

    const stepsSection = screen.getByRole("heading", { level: 2, name: "How it works" }).closest("section")!;
    const titles = within(stepsSection)
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(service.howItWorks!.map((step, i) => `Step ${i + 1}: ${step.title}`));
    expect(stepsSection.querySelector("ol")!.className).toContain("lg:grid-cols-4");
  });

  it("shows only approved gallery items for this service", () => {
    expect(resolveExperienceGallery(service).map((item) => item._id)).toEqual(expected.gallery);
    render(<ServiceExperienceTemplate service={service} />);
    expect(screen.queryByRole("button", { name: /Pending/ })).toBeNull();
    expect(screen.getByRole("link", { name: /View Gallery/ })).toHaveAttribute("href", "/gallery");
  });

  it("links to the other experiences but never itself", () => {
    render(<ServiceExperienceTemplate service={service} />);
    const section = screen.getByRole("heading", { level: 2, name: "Explore more experiences" }).closest("section")!;
    const links = within(section).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(
      expected.related.map((title) => expect.stringContaining(title)),
    );
    for (const link of links) {
      expect(link.getAttribute("href")).not.toContain(service.slug);
      expect(link.getAttribute("href")).toMatch(/^\/experiences\//);
    }
  });

  it("emits a breadcrumb with the short page name", () => {
    const crumbs = buildServiceBreadcrumbJsonLd(service);
    expect(crumbs.itemListElement.map((item) => item.name)).toEqual(["Home", "Experiences", expected.breadcrumb]);
    expect(crumbs.itemListElement[2]!.item).toMatch(new RegExp(`/experiences/${service.slug}$`));
  });
});

describe("equipment showcase", () => {
  it("lists available catalogue items in CMS order and links into the catalogue", () => {
    const showcase = resolveEquipmentShowcase(equipmentService);
    expect(showcase.items.map((item) => item.slug)).toEqual([
      "event-lighting-kit",
      "guest-accessory-pack",
      "print-consumables-set",
    ]);
    expect(showcase.cta).toMatchObject({ label: "Browse all equipment", href: "/equipment/" });

    render(<ServiceExperienceTemplate service={equipmentService} />);
    const section = screen.getByRole("heading", { level: 2, name: "Explore the catalogue." }).closest("section")!;
    expect(section.id).toBe("equipment");
    expect(within(section).getByRole("link", { name: "Event lighting kit" })).toHaveAttribute(
      "href",
      "/equipment/event-lighting-kit",
    );
    expect(within(section).getByText("Accessories")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /Browse all equipment/ })).toHaveAttribute("href", "/equipment");
    expect(within(section).queryByText("Retired kit")).toBeNull();
    expect(section.querySelector("form, button")).toBeNull();
    expect(section.textContent).not.toMatch(/£|add to (cart|basket)|buy now/i);
  });

  it("is hidden for services without selected equipment", () => {
    const { container } = render(<ServiceExperienceTemplate service={aiService} />);
    expect(container.querySelector("#equipment")).toBeNull();
    expect(resolveEquipmentShowcase({ ...equipmentService, relatedEquipment: null }).items).toEqual([]);
  });
});

describe("optional sections and draft safety", () => {
  it("renders a bare experience service without crashing and hides empty sections", () => {
    const { container } = render(
      <ServiceExperienceTemplate
        service={{ _id: "service-wedding-event-photography", title: "Wedding", slug: "wedding-event-photography", pageLayout: "experience" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Wedding" })).toBeInTheDocument();
    expect(container.querySelector("#equipment")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Explore more experiences" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "How it works" })).toBeNull();
    expect(screen.getByRole("link", { name: /Get a quote/ })).toHaveAttribute(
      "href",
      "/contact?service=wedding-event-photography",
    );
  });

  it("ignores an accent that is not part of the heading", () => {
    expect(resolveExperienceHero({ ...aiService, heroHeadingAccent: "Sparkle" }).headingAccent).toBeNull();
  });

  it("falls back from the short page name to the hero heading and service name", () => {
    expect(resolveBreadcrumbLabel(aiService)).toBe("AI Photo Booth Hire");
    expect(resolveBreadcrumbLabel({ ...aiService, breadcrumbLabel: " " })).toBe(aiService.heroHeading);
    expect(resolveBreadcrumbLabel({ title: "AI", heroHeading: null, breadcrumbLabel: null })).toBe("AI");
  });

  it("drops the current service from related experiences even with stega-encoded slugs", () => {
    const stega = "\u200b\u200c\u200d\ufeff";
    const items = resolveRelatedExperiences({
      ...aiService,
      slug: `ai-photo-booth-hire${stega}`,
      relatedServices: [{ ...relatedAi, _id: "drafts-copy", slug: `ai-photo-booth-hire${stega}` }, related360, related360],
    }).items;
    expect(items.map((item) => item._id)).toEqual(["service-360-photo-booth-hire"]);
  });
});

describe("experience routes, metadata and enquiry preselection", () => {
  beforeEach(() => loadServicePageData.mockReset());

  it.each(cases)("renders $service.slug with unique SEO metadata", async ({ service, title }) => {
    const { default: Page, generateMetadata } = await import("@/app/(website)/experiences/[slug]/page");
    loadServicePageData.mockResolvedValue({ service, relatedServices: [], usingFixtures: false });

    const metadata = await generateMetadata({ params: Promise.resolve({ slug: service.slug }) });
    expect(metadata.title).toBe(title);
    expect(metadata.description).toBe(service.seo!.metaDescription);
    expect(String(metadata.alternates?.canonical)).toMatch(new RegExp(`/experiences/${service.slug}$`));
    expect(metadata.openGraph?.title).toBe(title);
    expect(JSON.stringify(metadata.openGraph?.images)).toContain(service.heroMedia!.sanityImage!.asset!.url!);

    const view = render(await Page({ params: Promise.resolve({ slug: service.slug }) }));
    expect(view.container.querySelector("#experience")).not.toBeNull();
    const jsonLd = JSON.parse(view.container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(jsonLd.map((entry: { "@type": string }) => entry["@type"])).toEqual(["Service", "BreadcrumbList"]);
    expect(jsonLd[0]).not.toHaveProperty("aggregateRating");
  });

  it("offers every canonical service on the contact form so enquiries preselect", () => {
    const values = DEFAULT_SERVICE_INTERESTS.map((option) => option.value);
    for (const slug of ["360-photo-booth-hire", "ai-photo-booth-hire", "wedding-event-photography", "event-equipment-supplies"]) {
      expect(values).toContain(slug);
      expect(DEFAULT_ENQUIRY_ALLOWLISTS.serviceInterests).toContain(slug);
    }
  });
});

describe("CMS contract", () => {
  it("queries the new optional experience fields", () => {
    for (const field of [
      "breadcrumbLabel",
      "heroHeadingAccent",
      "galleryDescription",
      "equipmentHeading",
      "equipmentDescription",
      "equipmentCta",
      "relatedHeading",
    ]) {
      expect(serviceBySlugQuery).toContain(field);
    }
    expect(serviceBySlugQuery).toMatch(/relatedServices\[\]->\{/);
    expect(serviceBySlugQuery).toMatch(/relatedEquipment\[\]->\{/);
  });

  it("keeps new schema fields optional and grouped into editor tabs", () => {
    const fields = serviceSchema.fields as Array<{ name: string; group?: string; validation?: unknown }>;
    const byName = new Map(fields.map((field) => [field.name, field]));
    const expectations: Record<string, string> = {
      breadcrumbLabel: "content",
      heroHeadingAccent: "hero",
      heroMedia: "hero",
      heroMobileMedia: "hero",
      introMedia: "intro",
      features: "intro",
      benefits: "details",
      howItWorks: "details",
      equipmentHeading: "equipment",
      relatedEquipment: "equipment",
      equipmentCta: "equipment",
      galleryDescription: "media",
      gallery: "media",
      enquiryCta: "closing",
      relatedServices: "relations",
      seo: "seo",
    };
    for (const [name, group] of Object.entries(expectations)) {
      expect(byName.get(name)?.group, name).toBe(group);
    }
    const groups = (serviceSchema.groups ?? []).map((group) => group.name);
    for (const group of new Set(Object.values(expectations))) expect(groups).toContain(group);
  });

  it("draws a distinct icon for every Studio icon option", () => {
    const sparkle = renderToStaticMarkup(<ExperienceIcon iconKey="sparkle" />);
    for (const option of EXPERIENCE_ICON_OPTIONS) {
      const markup = renderToStaticMarkup(<ExperienceIcon iconKey={option.value} />);
      // “Premium” uses the sparkle on purpose, and its Studio name says so.
      if (!["sparkle", "premium"].includes(option.value)) {
        expect(markup.replace(/data-icon="[^"]*"/, ""), option.value).not.toBe(
          sparkle.replace(/data-icon="[^"]*"/, ""),
        );
      }
    }
    expect(renderToStaticMarkup(<ExperienceIcon iconKey="constructor" />).replace(/data-icon="[^"]*"/, "")).toBe(
      sparkle.replace(/data-icon="[^"]*"/, ""),
    );
  });
});
