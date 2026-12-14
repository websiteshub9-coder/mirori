import { describe, expect, it } from "vitest";

import { buildObjectKey, sanitizeFilename } from "@/lib/media/object-keys";
import { validateMediaUpload } from "@/lib/media/validation";

describe("validateMediaUpload", () => {
  it("accepts a valid jpeg", () => {
    const result = validateMediaUpload({
      filename: "hero.jpg",
      mimeType: "image/jpeg",
      fileSize: 1024,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects mime/extension mismatch", () => {
    const result = validateMediaUpload({
      filename: "hero.jpg",
      mimeType: "image/png",
      fileSize: 1024,
    });
    expect(result.ok).toBe(false);
  });

  it("rejects oversized files", () => {
    const result = validateMediaUpload({
      filename: "big.mp4",
      mimeType: "video/mp4",
      fileSize: 50 * 1024 * 1024,
    });
    expect(result.ok).toBe(false);
  });
});

describe("object keys", () => {
  it("sanitizes filenames", () => {
    expect(sanitizeFilename("My Photo!!.JPG")).toBe("my-photo-.jpg");
  });

  it("builds unique prefixed keys", () => {
    const key = buildObjectKey("gallery/", "Event Shot.png");
    expect(key.startsWith("gallery/")).toBe(true);
    expect(key.endsWith("-event-shot.png")).toBe(true);
  });
});
