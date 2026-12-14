import { randomUUID } from "node:crypto";

import type { R2KeyPrefix } from "@/lib/media/types";

/**
 * Build a unique R2 object key to prevent accidental overwrites.
 * Format: {prefix}{yyyy}/{mm}/{uuid}-{sanitized-filename}
 */
export function buildObjectKey(prefix: R2KeyPrefix, originalFilename: string): string {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const uuid = randomUUID();
  const safeName = sanitizeFilename(originalFilename);
  return `${prefix}${year}/${month}/${uuid}-${safeName}`;
}

export function sanitizeFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? "file";
  return base
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^\.+/, "")
    .toLowerCase()
    .slice(0, 120);
}
