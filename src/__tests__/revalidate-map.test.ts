import { describe, expect, it } from "vitest";

import { isWebsiteContentType, planRevalidation } from "@/lib/sanity/revalidate-map";
import { contentTags } from "@/sanity/queries";
import { schemaTypes } from "@/sanity/schemas";

type SchemaNode = { type?: string; to?: unknown; of?: unknown; fields?: unknown };

/** Document types a schema definition points to, through arrays and shared objects too. */
function referencedTypes(node: unknown, seen = new Set<string>()): string[] {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) return node.flatMap((entry) => referencedTypes(entry, seen));
  const { type, to, of, fields } = node as SchemaNode;
  if (type === "reference") {
    return (Array.isArray(to) ? to : [to]).map((target) => (target as { type: string }).type);
  }
  const shared = schemaTypes.find((entry) => entry.name === type);
  const nested =
    shared && !seen.has(shared.name) ? referencedTypes(shared, new Set(seen).add(shared.name)) : [];
  return [...nested, ...referencedTypes(of, seen), ...referencedTypes(fields, seen)];
}

const documentTypes = schemaTypes.filter((entry) => entry.type === "document");

describe("refresh map against the schema", () => {
  it.each(documentTypes.map((entry) => entry.name))("covers %s", (name) => {
    expect(isWebsiteContentType(name)).toBe(true);
  });

  it("refreshes every page that embeds a changed document", () => {
    const missing: string[] = [];
    for (const container of documentTypes) {
      const pageTag = planRevalidation({ _type: container.name }).tags[0]!;
      for (const target of new Set(referencedTypes(container.fields))) {
        if (!planRevalidation({ _type: target }).tags.includes(pageTag)) {
          missing.push(`${target} is shown by ${container.name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("planRevalidation", () => {
  it("maps homepage updates to homepage tag and home path", () => {
    const plan = planRevalidation({ _type: "homepage" });
    expect(plan.tags).toContain(contentTags.homepage);
    expect(plan.paths).toContain("/");
  });

  it("scopes service updates by slug", () => {
    const plan = planRevalidation({
      _type: "service",
      slug: { current: "360-photo-booth-hire" },
    });
    expect(plan.tags).toContain(contentTags.services);
    expect(plan.tags).toContain("service:360-photo-booth-hire");
    expect(plan.paths.some((path) => path.includes("360-photo-booth-hire"))).toBe(true);
  });

  it("revalidates gallery items onto gallery + homepage without full-site blast", () => {
    const gallery = planRevalidation({ _type: "galleryItem" });
    expect(gallery.tags).toEqual(
      expect.arrayContaining([contentTags.gallery, contentTags.homepage]),
    );
    expect(gallery.paths).toEqual(expect.arrayContaining(["/gallery/", "/"]));

    const testimonial = planRevalidation({ _type: "testimonial" });
    expect(testimonial.tags).toEqual([
      contentTags.testimonials,
      contentTags.homepage,
      contentTags.services,
    ]);
  });

  it("falls back to all content tags when type is missing", () => {
    const plan = planRevalidation({});
    expect(plan.tags).toEqual(expect.arrayContaining(Object.values(contentTags)));
  });
});
