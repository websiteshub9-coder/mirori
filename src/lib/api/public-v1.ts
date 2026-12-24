import type { NextRequest } from "next/server";

import { isPublicContentUnavailable } from "@/lib/api/public-content";
import { jsonError, jsonOk } from "@/lib/api/responses";

/**
 * Shared behaviour of /api/public/v1/*: read-only, published content only, open to any site.
 * Changing or removing a field is a breaking change and needs a v2.
 */
export const PUBLIC_API_VERSION = "1";
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/** Short, because this copy sits outside Next.js and a Sanity publish cannot clear it. */
const HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
  "Access-Control-Allow-Origin": "*",
};

const ERROR_HEADERS = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" };

type Filter<T> = {
  /** Returns the test to apply, or null when the value is not allowed. */
  parse: (value: string) => ((item: T) => boolean) | null;
  expected: string;
};

type ListOptions<T> = {
  load: () => Promise<T[]>;
  filters?: Record<string, Filter<NoInfer<T>>>;
  extra?: Record<string, unknown>;
};

export function slugFilter<T>(read: (item: T) => string | null | undefined): Filter<T> {
  return {
    expected: "lower-case letters, digits and hyphens",
    parse: (value) =>
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 96
        ? (item) => read(item) === value
        : null,
  };
}

export function booleanFilter<T>(read: (item: T) => boolean): Filter<T> {
  return {
    expected: "true or false",
    parse: (value) =>
      value === "true" || value === "false" ? (item) => read(item) === (value === "true") : null,
  };
}

function parseInteger(value: string | null, fallback: number, min: number, max: number) {
  if (value === null) return fallback;
  if (!/^\d{1,6}$/.test(value)) return null;
  const number = Number(value);
  return number >= min && number <= max ? number : null;
}

function invalid(message: string) {
  return jsonError(400, "invalid_parameter", message, { headers: ERROR_HEADERS });
}

/** Runs `respond`, turning missing configuration and Sanity failures into safe errors. */
async function guarded(respond: () => Promise<Response>): Promise<Response> {
  if (isPublicContentUnavailable()) {
    return jsonError(503, "content_unavailable", "Published content is temporarily unavailable.", {
      headers: ERROR_HEADERS,
    });
  }
  try {
    return await respond();
  } catch {
    return jsonError(502, "content_fetch_failed", "Published content could not be loaded.", {
      headers: ERROR_HEADERS,
    });
  }
}

export function publicList<T>(request: NextRequest, { load, filters = {}, extra }: ListOptions<T>) {
  const query = request.nextUrl.searchParams;
  const limit = parseInteger(query.get("limit"), DEFAULT_LIMIT, 1, MAX_LIMIT);
  if (limit === null) return invalid(`"limit" must be a whole number from 1 to ${MAX_LIMIT}.`);
  const offset = parseInteger(query.get("offset"), 0, 0, 100_000);
  if (offset === null) return invalid('"offset" must be a whole number, 0 or more.');

  const tests: Array<(item: T) => boolean> = [];
  for (const [name, value] of query) {
    if (name === "limit" || name === "offset") continue;
    const filter = Object.hasOwn(filters, name) ? filters[name] : undefined;
    if (!filter) return invalid("Unknown query parameter.");
    const test = filter.parse(value);
    if (!test) return invalid(`"${name}" must be ${filter.expected}.`);
    tests.push(test);
  }

  return guarded(async () => {
    const matching = (await load()).filter((item) => tests.every((test) => test(item)));
    const items = matching.slice(offset, offset + limit);
    return jsonOk(
      {
        version: PUBLIC_API_VERSION,
        items,
        pagination: { total: matching.length, limit, offset, count: items.length },
        ...extra,
      },
      { headers: HEADERS },
    );
  });
}

export function publicDocument<T extends object>(load: () => Promise<T>) {
  return guarded(async () =>
    jsonOk({ version: PUBLIC_API_VERSION, ...(await load()) }, { headers: HEADERS }),
  );
}
