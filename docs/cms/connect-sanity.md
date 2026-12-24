# Connect the Sanity project

Mirori’s website is already wired to Sanity. Use this checklist to finish credentials, seed content, and verify editing.

## Current project

| Setting | Value |
| --- | --- |
| Project ID | `cvubs1pr` |
| Dataset | `production` |
| Studio | `/studio` |
| API version | `2025-01-01` (override with `NEXT_PUBLIC_SANITY_API_VERSION`) |

## Environment variables

Copy `.env.example` → `.env.local` (or keep your existing file). Required keys:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=cvubs1pr
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SANITY_API_READ_TOKEN=...          # Viewer — drafts/preview (server-only)
SANITY_API_WRITE_TOKEN=...         # Editor — only for seed/scripts (server-only)
SANITY_REVALIDATE_SECRET=...       # Webhook + manual revalidate secret
```

Rules:

- Never use `NEXT_PUBLIC_` for tokens.
- Never commit `.env.local`.
- Run `pnpm sanity:ensure-env` to append missing non-secret defaults / generate a local revalidate secret without overwriting existing values.

## Tokens

In [Sanity Manage](https://www.sanity.io/manage/project/cvubs1pr) → API → Tokens:

| Token | Access | Env var |
| --- | --- | --- |
| Viewer | Read published + drafts | `SANITY_API_READ_TOKEN` |
| Editor | Create/update documents (seed only) | `SANITY_API_WRITE_TOKEN` |

## CORS / Studio hosts (required before Studio login works)

Until localhost is allow-listed, `/studio` shows **Connect this Studio to your project** / **Add CORS origin**.

In [Sanity Manage → cvubs1pr → API → CORS origins](https://www.sanity.io/manage/project/cvubs1pr/api#cors):

1. Add `http://localhost:3000` (allow credentials)
2. Add your Vercel preview URL and production domain when deploying
3. Reload `/studio` and sign in (Google / GitHub / email)

## Seed / migrate content (idempotent)

With an Editor write token in `.env.local`:

```bash
pnpm sanity:seed -- --dry-run
pnpm sanity:seed
node scripts/verify-sanity-content.mjs
```

Uploads fixture images to Sanity assets, creates missing singletons (including a fully populated **Mirori Homepage** with sections), services, gallery, equipment, FAQs, locations, and draft legal shells. Never overwrites non-empty existing documents. Demo testimonials stay as drafts / pending. Demo blog posts stay unpublished.

Client editing walkthrough: [client-editing-guide.md](./client-editing-guide.md).

## Verify Studio

```bash
pnpm dev
```

Open `http://localhost:3000/studio`, sign in with a Sanity account that has project access, then:

1. Open **Homepage** → change a section heading → Publish
2. Open the public site `/` and confirm the new heading
3. Edit a **Service** short description → Publish → check `/experiences/...`
4. Add a **Gallery item** with approval **Approved** → check `/gallery/`
5. Add a **Testimonial** with approval **Approved** → check homepage / `/reviews/`
6. Edit **Navigation** or **Footer** → confirm chrome updates

## Draft preview

1. In Studio, use **Presentation** (or leave a document unpublished)
2. Draft enable route: `/api/draft-mode/enable` (Presentation supplies the Sanity preview secret)
3. Disable: `/api/draft-mode/disable`
4. Public visitors must never see draft documents

## Publishing and website updates

Two independent paths refresh the website after a publish, unpublish or delete:

1. **Studio** calls `/api/studio/revalidate`. The server reads the published document back from Sanity, refreshes the pages that show it, and Studio tells the editor whether that worked.
2. **The Sanity webhook** calls `/api/webhooks/sanity`. It also covers changes made outside this Studio, such as scripts, the Sanity API or scheduled releases.

Which pages a document type refreshes is defined in `src/lib/sanity/revalidate-map.ts` and tested against the schema. Pages also refresh themselves about a minute after they were last built, as a safety net.

### Webhook settings

In [Sanity Manage → API → Webhooks](https://www.sanity.io/manage/project/cvubs1pr/api/webhooks), use **one** webhook:

| Setting | Value |
| --- | --- |
| URL | `https://YOUR_DOMAIN/api/webhooks/sanity` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `!(_type match "system.*") && !(_type match "sanity.*")` |
| Projection | `{ _type, _id, "slug": slug.current }` |
| HTTP method | `POST` |
| HTTP header | `x-sanity-webhook-secret` = the value of `SANITY_REVALIDATE_SECRET` in Vercel |
| Drafts and versions | Off |

Typing the same value into the webhook’s own **Secret** field also works, because the endpoint checks Sanity’s signature too.

If new photos and articles should also be announced to an automation tool, use the longer projection in `docs/integrations/webhooks.md`. Do not create a second webhook.

### Test procedure for the live site

Run this only with the client’s approval. It publishes one clearly labelled article for a few minutes.

1. In Studio, create an article titled **TEST – please ignore**, with the address `test-please-ignore`, today’s date and one sentence. Under **Search engine settings**, switch on **Hide this page from Google**.
2. Click **Publish**. Studio should say **“Website refreshed”**.
3. Open `/blog/test-please-ignore` and `/blog`. The article must be visible.
4. In Sanity Manage, open the webhook’s **attempts log**. The newest attempt must show **200**. This proves the webhook itself, because Studio also refreshes the site on its own.
5. Change the sentence, publish and check again.
6. Clean up: choose **Unpublish**, check that the article has gone from `/blog`, then delete the draft.

If step 4 shows 401, the secret in Sanity differs from `SANITY_REVALIDATE_SECRET` in Vercel.

### Diagnosing a webhook

Compare the webhook’s attempts log in Sanity with the Vercel log lines starting `[sanity-webhook]`:

| Status | Meaning |
| --- | --- |
| 200 | Refreshed, or ignored because the document is not website content |
| 400 | The body is not JSON, or the projection has no `_type` |
| 401 | The secret does not match. The log lists which header names arrived, never values |
| 503 | `SANITY_REVALIDATE_SECRET` is missing in Vercel; set it and redeploy |

To refresh by hand, send `POST /api/revalidate` with `Authorization: Bearer <SANITY_REVALIDATE_SECRET>` and a body such as `{"_type":"homepage"}`.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Studio shows “not connected” | `NEXT_PUBLIC_SANITY_PROJECT_ID` |
| Pages empty in production | Publish documents; confirm fixtures flags are off |
| Drafts visible publicly | Must not set draft mode for anonymous users; check CDN perspective |
| Images broken | Prefer Sanity upload in `mediaRef`; `cdn.sanity.io` is allow-listed |
| Webhook 401/503 | `SANITY_REVALIDATE_SECRET` set in Vercel + Sanity webhook |

## Still client-owned after seed

- Hero / gallery / portrait images
- Approved real testimonials only
- Equipment catalogue items
- Blog posts
- Counsel-approved legal copy
- Final pricing labels (leave POA until approved)
