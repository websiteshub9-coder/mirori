# Draft & preview architecture

## Goals

- Public site: published content only
- Authorized preview: drafts via draft mode
- Secure enable/disable endpoints
- Presentation / Visual Editing ready

## Implemented in Phase 2A

| Piece | Status |
| --- | --- |
| Published client (`perspective: "published"`, CDN) | Done |
| Preview client (`previewDrafts` + read token + stega) | Done |
| `sanityFetch({ preview })` | Done |
| Draft mode enable route | `/api/draft-mode/enable` (secret + token required) |
| Draft mode disable route | `/api/draft-mode/disable` |
| Presentation tool plugin | Registered in `sanity.config.ts` |
| Content helpers honour `draftMode()` | `src/sanity/lib/content.ts` |

## Not verified yet (needs credentials)

- Live Presentation session in Studio
- `defineLive` wiring (`src/sanity/live.ts` still reports `enabled: false`)
- End-to-end stega Visual Editing overlays on pages
- Webhook-driven revalidation

Do **not** claim preview works until those are tested against a real Sanity project.

## Security

- Enable requires `SANITY_REVALIDATE_SECRET` query param match
- Enable requires `SANITY_API_READ_TOKEN`
- Tokens are never `NEXT_PUBLIC_*`
- Redirect targets are path-only (open redirect hardened)

## Tomorrow (after credentials)

1. Set project ID, dataset, read token, revalidate secret in `.env.local`
2. Open Studio → Presentation
3. Confirm draft-mode cookie is set via enable route
4. Load a draft document on the site and confirm unpublished fields appear
5. Then wire `defineLive` and mark `sanityLiveStatus.enabled` only after verification
