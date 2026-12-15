# Draft & preview architecture

## Goals

- Public site: published content only
- Authorized preview: drafts via draft mode
- Secure enable/disable endpoints
- Presentation ready

## Implemented

| Piece | Status |
| --- | --- |
| Published client (`perspective: "published"`, CDN) | Done |
| Preview client (`previewDrafts` + read token + stega) | Done |
| `sanityFetch({ preview })` | Done |
| Draft mode enable | `/api/draft-mode/enable` via `defineEnableDraftMode` |
| Draft mode disable | `/api/draft-mode/disable` |
| Presentation tool plugin | Registered in `sanity.config.ts` |
| Content helpers honour `draftMode()` | `src/sanity/lib/content.ts` |
| Webhook revalidation | `/api/webhooks/sanity` + `/api/revalidate` |

## Security

- Enable requires configured project + `SANITY_API_READ_TOKEN`
- Presentation supplies Sanity’s preview secret to `defineEnableDraftMode`
- Tokens are never `NEXT_PUBLIC_*`
- Disable redirects are path-only (open-redirect hardened)

## Not fully migrated

- `defineLive` / Live Content API cache-component rewrite (`src/sanity/live.ts` still `enabled: false`)
- End-to-end Visual Editing overlays still need a verified Presentation session in your browser after Sanity login

## Smoke test

1. Publish a homepage heading change and confirm `/` updates (ISR/webhook)
2. Leave a draft-only change unpublished
3. Open Presentation or enable draft mode and confirm the draft appears for you
4. In a private/incognito window without draft mode, confirm the draft is absent
5. Hit `/api/draft-mode/disable`
