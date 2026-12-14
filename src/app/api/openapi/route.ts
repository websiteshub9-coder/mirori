import { readFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

/** Serve the OpenAPI document for development and staging consumers. */
export async function GET() {
  const filePath = path.join(process.cwd(), "openapi", "openapi.yaml");
  try {
    const body = await readFile(filePath, "utf8");
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/yaml; charset=utf-8",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "openapi_missing",
          message: "OpenAPI document is unavailable.",
        },
      },
      { status: 404 },
    );
  }
}
