import { describe, expect, it } from "vitest";

import {
  hasServicePanelVideo,
  resolvePanelVideoUrl,
} from "@/features/homepage/components/service-panel-media";
import type { ServicePanelVideoContent } from "@/types/content";

describe("service panel video helpers", () => {
  it("resolves Sanity file URLs", () => {
    const panel: ServicePanelVideoContent = {
      file: { asset: { url: "https://cdn.sanity.io/files/x/y/clip.mp4" } },
    };
    expect(resolvePanelVideoUrl(panel)).toBe(
      "https://cdn.sanity.io/files/x/y/clip.mp4",
    );
    expect(hasServicePanelVideo(panel)).toBe(true);
  });

  it("prefers R2 video when mediaType is video", () => {
    const panel: ServicePanelVideoContent = {
      file: { asset: { url: "https://cdn.sanity.io/files/x/y/clip.mp4" } },
      r2: {
        objectKey: "services/360.mp4",
        publicUrl: "https://media.example.com/services/360.mp4",
        mediaType: "video",
      },
    };
    expect(resolvePanelVideoUrl(panel)).toBe(
      "https://media.example.com/services/360.mp4",
    );
  });

  it("ignores empty panel video", () => {
    expect(resolvePanelVideoUrl(null)).toBeNull();
    expect(hasServicePanelVideo({})).toBe(false);
    expect(
      resolvePanelVideoUrl({
        r2: {
          objectKey: "x.jpg",
          publicUrl: "https://media.example.com/x.jpg",
          mediaType: "image",
        },
      }),
    ).toBeNull();
  });
});
