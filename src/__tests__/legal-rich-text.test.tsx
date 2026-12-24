import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LegalPageTemplate } from "@/features/legal/templates/legal-page-template";
import type { LegalPageContent } from "@/types/content";

afterEach(cleanup);

const span = (text: string, marks: string[] = []) => ({ _type: "span", _key: text, text, marks });
const block = (children: ReturnType<typeof span>[], extra = {}) => ({
  _type: "block",
  _key: children.map((child) => child.text).join(),
  style: "normal",
  markDefs: [],
  children,
  ...extra,
});
const show = (fields: Partial<LegalPageContent>) =>
  render(<LegalPageTemplate page={{ _id: "p", title: "Policy", slug: "policy", ...fields } as LegalPageContent} />);

describe("policy formatting from Sanity", () => {
  it("keeps headings in order under one page title", () => {
    show({
      body: [
        block([span("Section")], { style: "h2" }),
        block([span("Subsection")], { style: "h3" }),
        block([span("Detail")], { style: "h4" }),
      ],
    });
    expect(screen.getAllByRole("heading").map((h) => `${h.tagName} ${h.textContent}`)).toEqual([
      "H1 Policy",
      "H2 Section",
      "H3 Subsection",
      "H4 Detail",
    ]);
  });

  it("keeps numbered, bulleted and nested lists as real lists", () => {
    show({
      body: [
        block([span("First")], { listItem: "number", level: 1 }),
        block([span("Second")], { listItem: "number", level: 1 }),
        block([span("Text between")]),
        block([span("Point")], { listItem: "bullet", level: 1 }),
        block([span("Sub-point")], { listItem: "bullet", level: 2 }),
      ],
    });
    const numbered = screen.getByText("First").closest("ol")!;
    expect(within(numbered).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Text between").tagName).toBe("P");
    expect(screen.getByText("Sub-point").closest("ul")!.parentElement!.closest("ul")).not.toBeNull();
  });

  it("keeps bold, italic and links, and never makes an unsafe link", () => {
    show({
      body: [
        block(
          [
            span("Bold", ["strong"]),
            span("Italic", ["em"]),
            span("Regulator", ["web"]),
            span("Email us", ["mail"]),
            span("Unsafe", ["bad"]),
          ],
          {
            markDefs: [
              { _key: "web", _type: "link", href: "https://ico.org.uk/", openInNewTab: true },
              { _key: "mail", _type: "link", href: "mailto:hello@example.com" },
              { _key: "bad", _type: "link", href: "javascript:alert(1)" },
            ],
          },
        ),
      ],
    });
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(screen.getByText("Italic").tagName).toBe("EM");
    const regulator = screen.getByRole("link", { name: "Regulator" });
    expect(regulator).toHaveAttribute("href", "https://ico.org.uk/");
    expect(regulator).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "Email us" })).toHaveAttribute("href", "mailto:hello@example.com");
    expect(screen.getByText(/Unsafe/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Unsafe" })).toBeNull();
  });

  it.each([null, undefined, []])("still shows the page when the content is %j", (body) => {
    show({ body });
    expect(screen.getByRole("heading", { level: 1, name: "Policy" })).toBeInTheDocument();
  });

  it("still shows older plain-text policies", () => {
    show({ body: null, bodyPlain: "An older policy." });
    expect(screen.getByText("An older policy.")).toBeInTheDocument();
  });
});
