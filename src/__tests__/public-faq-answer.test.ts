import { expect, it } from "vitest";

import { serializePublicFaq } from "@/lib/api/public-serializers";
import type { FaqContent } from "@/types/content";

it("gives the answer in the older FAQ endpoint when it has formatting", () => {
  const answer = [
    { _type: "block", _key: "a", children: [{ _type: "span", _key: "s", text: "Yes, across the UK.", marks: [] }] },
  ];
  expect(serializePublicFaq({ _id: "f", question: "Do you travel?", answer } as unknown as FaqContent).answer).toBe(
    "Yes, across the UK.",
  );
});
