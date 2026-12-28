// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchDocs = vi.fn();
const commit = vi.fn();
const patched: Array<{ id: string; rev: string; set: Record<string, unknown> }> = [];

vi.mock("next-sanity", () => ({
  createClient: () => ({
    fetch: fetchDocs,
    transaction: () => {
      const transaction = {
        patch: (id: string, build: (patch: unknown) => unknown) => {
          const entry = { id, rev: "", set: {} };
          const patch = {
            ifRevisionId: (rev: string) => ((entry.rev = rev), patch),
            set: (set: Record<string, unknown>) => ((entry.set = set), patch),
          };
          build(patch);
          patched.push(entry);
          return transaction;
        },
        commit,
      };
      return transaction;
    },
  }),
}));

type Plan = { set: Record<string, unknown>; changes: unknown[] };
type Script = { planDocument: (doc: Record<string, unknown>) => Plan; main: (apply?: boolean) => Promise<number> };
const load = async () =>
  // @ts-expect-error -- plain JavaScript maintenance script without types
  (await import("../../scripts/update-service-names-and-prices.mjs")) as unknown as Script;

const PHOTOGRAPHY = "Wedding & Events Photography & Video";
const EQUIPMENT = "Events • Exhibitions • Occasions Hire Equipment";
const onRequest = { _type: "pricingInfo", currency: "GBP", priceLabel: "Price on request", priceOnRequest: true };

const wedding = {
  _id: "service-wedding-event-photography",
  _rev: "r1",
  title: "Wedding & Event Photo and Video Services",
  homepageTitle: "Wedding Photography",
  breadcrumbLabel: "Wedding & Event Photography",
  seo: { metaTitle: "Wedding & Event Photography UK", metaDescription: "keep" },
};
const lighting = {
  _id: "equipment-item-event-lighting-kit",
  _rev: "r2",
  pricing: onRequest,
  shortDescription: "Atmospheric lighting support for celebrations. Pricing confirmed directly with Mirori.",
};

describe("service names and demo prices script", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "test");
    vi.stubEnv("SANITY_API_WRITE_TOKEN", "secret-token");
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "cwd").mockReturnValue(mkdtempSync(join(tmpdir(), "mirori-")));
    patched.length = 0;
    fetchDocs.mockReset();
    commit.mockReset().mockResolvedValue({});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("renames services, menu items and orbit labels only", async () => {
    const { planDocument } = await load();
    expect(planDocument(wedding).set).toEqual({
      title: PHOTOGRAPHY,
      homepageTitle: PHOTOGRAPHY,
      breadcrumbLabel: PHOTOGRAPHY,
      "seo.metaTitle": `${PHOTOGRAPHY} UK`,
    });
    expect(
      planDocument({
        _id: "navigation",
        primaryItems: [
          { _key: "a", label: "Experiences", children: [{ _key: "b", label: "Event Equipment & Supplies" }] },
          { _key: "c", label: "Equipment" },
        ],
      }).set,
    ).toEqual({ 'primaryItems[_key=="a"].children[_key=="b"].label': EQUIPMENT });
    expect(
      planDocument({
        _id: "homepage",
        sections: [{ _key: "s" }, { _key: "o", nodes: [{ _key: "n", label: "Wedding Photography" }, { _key: "m", label: "Event Photography" }] }],
      }).set,
    ).toEqual({ 'sections[_key=="o"].nodes[_key=="n"].label': PHOTOGRAPHY });
  });

  it("tidies the first wording and reorders the homepage panels once", async () => {
    const { planDocument } = await load();
    expect(planDocument({ _id: wedding._id, title: "Wedding and Events Photography and Video" }).set).toEqual({ title: PHOTOGRAPHY });
    expect(
      planDocument({ _id: "service-event-equipment-supplies", title: "Events - Exhibitions - Occasions Hire Equipment" }).set,
    ).toEqual({ title: EQUIPMENT });

    const panel = (id: string) => ({ _key: `k-${id}`, _ref: `service-${id}` });
    const old = ["360-photo-booth-hire", "ai-photo-booth-hire", "wedding-event-photography", "event-equipment-supplies"].map(panel);
    const home = (services: unknown[]) => ({ _id: "homepage", sections: [{ _key: "p", _type: "servicesOverviewSection", services }] });
    const reordered = [...old].reverse();
    expect(planDocument(home(old)).set).toEqual({ 'sections[_key=="p"].services': reordered });
    expect(planDocument(home(reordered)).changes).toEqual([]);
    expect(planDocument(home([old[1], old[0], old[2], old[3]])).changes).toEqual([]);
  });

  it("adds a demo price and keeps prices and text the client has already edited", async () => {
    const { planDocument } = await load();
    expect(planDocument(lighting).set).toMatchObject({
      pricing: { priceOnRequest: false, price: 85, currency: "GBP" },
      unit: "per day",
      shortDescription: "Atmospheric lighting support for celebrations.",
    });
    expect((planDocument(lighting).set.pricing as object)).not.toHaveProperty("priceLabel");
    expect(planDocument({ ...lighting, pricing: { price: 120, priceOnRequest: false } }).changes).toEqual([]);
    expect(planDocument({ ...lighting, pricing: { priceLabel: "From £99", priceOnRequest: true } }).changes).toEqual([]);
    expect(planDocument({ ...wedding, title: "Mine", homepageTitle: "Mine", breadcrumbLabel: "Mine", seo: {} }).changes).toEqual([]);
  });

  it("changes nothing without --apply, then publishes with a backup and never prints the token", async () => {
    const { main } = await load();
    const docs = [wedding, lighting, { _id: "drafts.equipment-item-event-lighting-kit" }];
    fetchDocs.mockResolvedValue(docs);
    expect(await main(false)).toBe(1);
    expect(commit).not.toHaveBeenCalled();

    expect(await main(true)).toBe(1);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(patched).toHaveLength(1);
    expect(patched[0]).toMatchObject({ id: wedding._id, rev: "r1" });

    const backups = join(process.cwd(), ".sanity-backups");
    expect(readFileSync(join(backups, readdirSync(backups)[0]!), "utf8")).toContain("Wedding & Event Photo and Video Services");
    const printed = vi.mocked(console.log).mock.calls.flat().join("\n");
    expect(printed).toContain("unpublished draft");
    expect(printed).not.toContain("secret-token");
  });
});
