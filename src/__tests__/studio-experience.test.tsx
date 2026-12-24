import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const listen = vi.hoisted(() => vi.fn());
vi.mock("sanity", async (importOriginal) => ({
  ...(await importOriginal<typeof import("sanity")>()),
  useClient: () => client,
  useCurrentUser: () => ({ id: "me" }),
}));
const client = { listen };

import { PublishStatus } from "@/sanity/plugins/publish-revalidate";
import { schemaTypes } from "@/sanity/schemas";
import { sectionTypes } from "@/sanity/schemas/sections";

type Handlers = { next: (event: unknown) => void };
let publish: (event: Record<string, unknown>) => void;
const fetchMock = vi.fn();

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  listen.mockReturnValue({
    subscribe: ({ next }: Handlers) => {
      publish = (event) =>
        act(() => next({ type: "mutation", identity: "me", documentId: "faq-1", ...event }));
      return { unsubscribe: vi.fn() };
    },
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("publish feedback", () => {
  it("says the website is refreshed only after the server confirms it", async () => {
    let answer!: (response: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (answer = resolve)));
    render(<PublishStatus />);
    publish({ result: { _type: "faq" } });
    expect(await screen.findByText(/Refreshing the website/)).toBeInTheDocument();
    expect(screen.queryByText(/Website refreshed/)).toBeNull();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({ id: "faq-1", type: "faq" });
    await act(async () => answer(new Response("{}", { status: 200 })));
    expect(await screen.findByText(/Website refreshed/)).toBeInTheDocument();
  });

  it("shows a failure with a working retry", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 502 }));
    render(<PublishStatus />);
    publish({ previous: { _type: "faq" } });
    const retry = await screen.findByRole("button", { name: "Try again" });
    expect(screen.queryByText(/Website refreshed/)).toBeNull();
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 200 }));
    fireEvent.click(retry);
    expect(await screen.findByText(/Website refreshed/)).toBeInTheDocument();
  });

  it("ignores other people's changes and uploads", async () => {
    render(<PublishStatus />);
    publish({ identity: "someone-else", result: { _type: "faq" } });
    publish({ result: { _type: "sanity.imageAsset" } });
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(fetchMock).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("status")).toBeEmptyDOMElement());
  });
});

type Node = {
  name?: string;
  title?: string;
  hidden?: unknown;
  readOnly?: unknown;
  description?: unknown;
  fields?: Node[];
  options?: { list?: Node[] };
};

describe("what editors read in Studio", () => {
  const visible: Array<{ path: string; text: string }> = [];
  (function walk(nodes: Node[], path: string) {
    for (const node of nodes) {
      if (node.hidden === true || node.readOnly === true || node.name === "r2Media") continue;
      const here = `${path}/${node.name ?? ""}`;
      for (const text of [node.title, node.description]) {
        if (typeof text === "string") visible.push({ path: here, text });
      }
      walk(node.fields ?? [], here);
      walk(node.options?.list ?? [], here);
    }
  })([...schemaTypes, ...sectionTypes] as Node[], "");

  it("never mentions storage or developer terms", () => {
    const jargon =
      /cloudflare|\bR2\b|sanity upload|media source|\bslug\b|eyebrow|\bCTA\b|open graph|frontend|portable text|\bH1\b|legacy/i;
    expect(visible.filter(({ text }) => jargon.test(text))).toEqual([]);
  });
});
