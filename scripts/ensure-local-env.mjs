/**
 * Appends missing non-destructive local env keys for Sanity integration.
 * Never overwrites existing values. Never prints secret values.
 */
import { randomBytes } from "crypto";
import { existsSync, readFileSync, appendFileSync } from "fs";
import { resolve } from "path";

const envPath = resolve(process.cwd(), ".env.local");
if (!existsSync(envPath)) {
  console.error(".env.local not found — create it from .env.example first.");
  process.exit(1);
}

const raw = readFileSync(envPath, "utf8");
const existing = new Set(
  raw
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=/);
      return m?.[1];
    })
    .filter(Boolean),
);

const additions = [];

if (!existing.has("NEXT_PUBLIC_SANITY_API_VERSION")) {
  additions.push("NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01");
}
if (!existing.has("NEXT_PUBLIC_SITE_URL")) {
  additions.push("NEXT_PUBLIC_SITE_URL=http://localhost:3000");
}
if (!existing.has("SANITY_REVALIDATE_SECRET")) {
  additions.push(`SANITY_REVALIDATE_SECRET=${randomBytes(32).toString("hex")}`);
}

if (additions.length === 0) {
  console.log("No missing Sanity integration env keys.");
  process.exit(0);
}

appendFileSync(
  envPath,
  `\n# Added by scripts/ensure-local-env.mjs for Sanity integration\n${additions.join("\n")}\n`,
);
console.log(
  `Appended ${additions.length} missing key(s): ${additions
    .map((line) => line.split("=")[0])
    .join(", ")}`,
);
