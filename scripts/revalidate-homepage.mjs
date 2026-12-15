import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const env = Object.fromEntries(
  (existsSync(resolve(".env.local")) ? readFileSync(".env.local", "utf8") : "")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const secret = env.SANITY_REVALIDATE_SECRET;
if (!secret) {
  console.error("Missing SANITY_REVALIDATE_SECRET");
  process.exit(1);
}

const base = env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
const res = await fetch(`${base}/api/revalidate`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${secret}`,
  },
  body: JSON.stringify({ _type: "homepage" }),
});

console.log(JSON.stringify({ status: res.status, body: await res.json() }, null, 2));
if (!res.ok) process.exit(1);
