import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EnquirySectionView } from "@/features/homepage/sections/enquiry-section";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { homepageQuery } from "@/sanity/queries";
import { enquirySection } from "@/sanity/schemas/sections/enquirySection";
import type { HomepageSectionContent } from "@/types/content";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function show(fields: Partial<HomepageSectionContent>) {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const section = { _key: "e", _type: "enquirySection", ...fields } as HomepageSectionContent;
  return render(<EnquirySectionView section={section} services={[]} />);
}

const BUILT_IN = [
  "Tell us a little about your plans.",
  "Tell us about your event and we'll get back to you with a quote.",
  "Quick enquiry",
];

describe("homepage enquiry text from Sanity", () => {
  it("shows the client's heading, text, form title and form text instead of the built-in words", () => {
    show({
      heading: "Your party, our booths",
      description: "Section text from Sanity",
      formEyebrow: "Form label from Sanity",
      formIntro: "Form title from Sanity",
      supportingText: "Form text from Sanity",
    });
    expect(screen.getByRole("heading", { name: "Your party, our booths" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Form title from Sanity" })).toBeInTheDocument();
    for (const text of ["Section text from Sanity", "Form label from Sanity", "Form text from Sanity"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    for (const text of BUILT_IN) expect(screen.queryByText(text)).toBeNull();
  });

  it("uses the built-in words only for fields that are empty", () => {
    show({ heading: "Your party, our booths", formIntro: "  ", supportingText: "Form text from Sanity" });
    expect(screen.getByRole("heading", { name: BUILT_IN[0]! })).toBeInTheDocument();
    expect(screen.getByText("Form text from Sanity")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your party, our booths" })).toBeInTheDocument();
  });

  it("asks Sanity for every editable text field and refreshes the homepage on publish", () => {
    const names = (enquirySection as unknown as { fields: { name: string }[] }).fields.map((f) => f.name);
    for (const name of ["heading", "description", "formEyebrow", "formIntro", "supportingText"]) {
      expect(names).toContain(name);
      expect(homepageQuery).toMatch(new RegExp(`\\b${name}\\b`));
    }
    expect(planRevalidation({ _type: "homepage" })).toMatchObject({
      tags: expect.arrayContaining(["homepage"]),
      paths: ["/"],
    });
  });
});
