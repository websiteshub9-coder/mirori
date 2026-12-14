const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/webm"]);

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".mp4",
  ".webm",
]);

/** 25 MB default cap for Phase 1 validation policy (adjust with client approval). */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export type MediaValidationInput = {
  filename: string;
  mimeType: string;
  fileSize: number;
};

export type MediaValidationResult =
  | { ok: true; mediaType: "image" | "video" }
  | { ok: false; reason: string };

export function validateMediaUpload(input: MediaValidationInput): MediaValidationResult {
  if (!Number.isFinite(input.fileSize) || input.fileSize <= 0) {
    return { ok: false, reason: "Invalid file size." };
  }

  if (input.fileSize > MAX_UPLOAD_BYTES) {
    return { ok: false, reason: `File exceeds ${MAX_UPLOAD_BYTES} byte limit.` };
  }

  const ext = getExtension(input.filename);
  if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, reason: "File extension is not allowed." };
  }

  const mime = input.mimeType.toLowerCase();
  const mimeOk = ALLOWED_IMAGE_MIME.has(mime) || ALLOWED_VIDEO_MIME.has(mime);
  if (!mimeOk) {
    return { ok: false, reason: "MIME type is not allowed." };
  }

  // Do not trust extension alone — require MIME/extension agreement.
  if (!mimeMatchesExtension(mime, ext)) {
    return { ok: false, reason: "MIME type does not match file extension." };
  }

  return {
    ok: true,
    mediaType: ALLOWED_VIDEO_MIME.has(mime) ? "video" : "image",
  };
}

function getExtension(filename: string): string | null {
  const match = /\.[a-z0-9]+$/i.exec(filename);
  return match?.[0]?.toLowerCase() ?? null;
}

function mimeMatchesExtension(mime: string, ext: string): boolean {
  const map: Record<string, string[]> = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "image/avif": [".avif"],
    "image/gif": [".gif"],
    "video/mp4": [".mp4"],
    "video/webm": [".webm"],
  };
  return map[mime]?.includes(ext) ?? false;
}
