# API architecture

## Status (Phase 4)

| Endpoint | Behaviour |
| --- | --- |
| `GET /api/health` | Live — integration status flags |
| `GET /api/openapi` | Serves `openapi/openapi.yaml` |
| `GET /api/content/services` | Published services JSON |
| `GET /api/content/equipment` | Published equipment JSON |
| `GET /api/content/pricing` | CMS pricing snapshot |
| `GET /api/content/faqs` | Published FAQs |
| `GET /api/content/service-areas` | Location / coverage pages |
| `POST /api/enquiries` | Website enquiry delivery |
| `POST /api/integrations/enquiries` | API-key enquiry delivery |
| `POST /api/webhooks/sanity` | Sanity publish → revalidate |
| `POST /api/revalidate` | Manual / CI revalidation |
| `POST /api/media/upload-url` | `501` — media phase |

See also: `docs/api/phase-4-integrations.md`

## Design principles

- Standardized JSON envelopes via `src/lib/api/responses.ts`
- Shared Zod validation for enquiries (`src/lib/validation/enquiry.ts`)
- API-key helpers for authorized agents (`src/lib/security/api-key.ts`)
- Shared rate limiting via Upstash when configured; production fails closed otherwise
- Node.js runtime on Route Handlers
- MCP-ready shapes under `/api/content/*` — do not build an MCP server in this phase
