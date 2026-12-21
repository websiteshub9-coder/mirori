import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BlogIndexTemplate } from "@/features/blog/templates/blog-index-template";
import { BlogArticleTemplate } from "@/features/blog/templates/blog-article-template";
import { buildBlogJsonLd } from "@/features/blog/lib/blog-json-ld";
import { buildEnquiryNotificationEmail } from "@/lib/email/templates";
import type { BlogPostCardContent, BlogPostDetailContent } from "@/types/content";
import { enquirySchema } from "@/lib/validation/enquiry";

afterEach(() => cleanup());

const posts: BlogPostCardContent[] = [
  {
    _id: "a",
    title: "Lighting a wedding reception",
    slug: "lighting-a-wedding",
    excerpt: "How atmosphere changes a room.",
    authorName: "Mirori",
    featured: true,
    readingMinutes: 4,
    publishedAt: "2026-06-01T00:00:00.000Z",
    categories: [{ _id: "c1", title: "Weddings", slug: "weddings" }],
    tags: ["lighting"],
  },
  {
    _id: "b",
    title: "Booth ideas for a summer party",
    slug: "booth-ideas",
    excerpt: "A short note on guest flow.",
    publishedAt: "2026-05-01T00:00:00.000Z",
    categories: [{ _id: "c2", title: "Parties", slug: "parties" }],
    tags: ["booth"],
  },
];

describe("blog pages", () => {
  it("renders the listing, a featured article and filters the rest", () => {
    render(
      <BlogIndexTemplate
        page={{ eyebrow: "Insights & inspiration", heading: "Ideas for unforgettable events", headingAccent: "unforgettable" }}
        posts={posts}
        categories={[
          { _id: "c1", title: "Weddings", slug: "weddings" },
          { _id: "c2", title: "Parties", slug: "parties" },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: /Ideas for unforgettable events/ })).toBeTruthy();
    expect(screen.getByText("Featured")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Parties/ }));
    expect(screen.getByText("Booth ideas for a summer party")).toBeTruthy();
    expect(screen.queryByText("Lighting a wedding reception")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Lighting a wedding reception")).toBeTruthy();
  });

  it("shows an empty state when nothing is published", () => {
    render(<BlogIndexTemplate page={{ heading: "Blog" }} posts={[]} categories={[]} />);
    expect(screen.getByText(/No published articles yet/)).toBeTruthy();
  });

  it("renders an article without inventing a related section for itself", () => {
    const post: BlogPostDetailContent = {
      ...posts[0]!,
      body: [
        {
          _type: "block",
          style: "h2",
          children: [{ _type: "span", text: "Set the mood" }],
        },
      ],
      relatedArticles: [posts[0]!, posts[1]!],
    };
    render(<BlogArticleTemplate post={post} />);
    expect(screen.getByRole("heading", { level: 1, name: "Lighting a wedding reception" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Set the mood" })).toBeTruthy();
    expect(screen.getByText("Booth ideas for a summer party")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1, name: "Lighting a wedding reception" })).toHaveLength(1);
    const ld = buildBlogJsonLd(post).map((entry) => entry["@type"]);
    expect(ld).toEqual(["BlogPosting", "BreadcrumbList"]);
  });
});

describe("enquiry email safety", () => {
  it("escapes HTML in the notification and rejects an invalid guest count", () => {
    const parsed = enquirySchema.parse({
      name: "Alex <script>",
      email: "alex@example.com",
      message: "Looking for a booth <img src=x>.",
      serviceInterest: "360-photo-booth-hire",
    });
    const email = buildEnquiryNotificationEmail({
      reference: "MIR-TEST",
      enquiry: parsed,
      receivedAt: "2026-12-21T00:00:00.000Z",
    });
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).not.toContain("<script>");
    expect(enquirySchema.safeParse({ ...parsed, guestCount: 0, message: parsed.message }).success).toBe(false);
  });
});
