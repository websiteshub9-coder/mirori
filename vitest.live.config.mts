import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const envFile = path.join(rootDir, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

/** Only for `pnpm email:test`, which sends one real email using .env.local. */
export default defineConfig({
  test: {
    environment: "node",
    include: ["scripts/live/**/*.check.ts"],
    // Keep the message ID visible in every terminal.
    reporters: ["default"],
    silent: false,
    retry: 0,
    testTimeout: 30_000,
  },
  resolve: { alias: { "@": path.resolve(rootDir, "./src") } },
});
