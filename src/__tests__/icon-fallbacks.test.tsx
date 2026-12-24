import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { WhyChooseSectionView } from "@/features/homepage/sections/why-choose-section";
import { ExperienceIcon } from "@/features/services/sections/experience/experience-icon";

const icon = (iconKey?: string | null) => renderToStaticMarkup(<ExperienceIcon iconKey={iconKey} />).replace(/data-icon="[^"]*"/, "");

describe("icons saved in the CMS", () => {
  it("draws the sparkle for “premium”, for an unknown icon and for none", () => {
    for (const key of ["premium", "retired-icon", "constructor", "", null]) expect(icon(key), String(key)).toBe(icon("sparkle"));
  });

  it("keeps a homepage point whose icon is unknown", () => {
    const html = renderToStaticMarkup(
      <WhyChooseSectionView
        section={{ _key: "why", _type: "whyChooseSection", heading: "Why Mirori" }}
        items={[
          { title: "Old point", iconKey: "retired-icon" },
          { title: "Premium point", iconKey: "premium" },
        ]}
      />,
    );
    expect(html).toContain("Old point");
    expect(html).toContain("Premium point");
  });
});
