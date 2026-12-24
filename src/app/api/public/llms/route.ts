import { buildLlmsTxt } from "@/lib/seo/llms-txt";

/** Served at /llms.txt (see next.config.ts). */
export async function GET() {
  try {
    return new Response(await buildLlmsTxt(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return new Response("Temporarily unavailable.\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}
