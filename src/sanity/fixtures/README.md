# Development fixtures

These fixtures exist only to support local UI work when Sanity credentials are not connected.

## Rules

1. Never use fixtures as a silent production fallback.
2. Only load them when `NODE_ENV === "development"` **and** `MIRORI_USE_DEV_FIXTURES=true`.
3. Do not invent real prices, reviews, or legal claims in fixtures.
4. Remove fixture usage from any page once it reads live Sanity content.

See `development.ts`.
