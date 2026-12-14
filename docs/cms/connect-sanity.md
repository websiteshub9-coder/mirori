# Connect the Sanity project (tomorrow)

Phase 2A is built to connect with **minimal code changes**. Follow these steps exactly.

## 1. Create the Sanity project

1. Go to https://www.sanity.io/manage
2. Create a project (name: Mirori)
3. Create dataset `production` (or match `NEXT_PUBLIC_SANITY_DATASET`)
4. Note the **Project ID**

## 2. Create tokens

In the Sanity project → API → Tokens:

| Token | Access | Env var |
| --- | --- | --- |
| Viewer / Read | Read drafts for preview | `SANITY_API_READ_TOKEN` |
| Editor / Write (optional) | Only if server-side writes are needed later | `SANITY_API_WRITE_TOKEN` |

Also choose a strong random string for `SANITY_REVALIDATE_SECRET` (webhook + draft-mode).

## 3. Configure environment

Copy `.env.example` → `.env.local` and set:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=yourProjectId
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
SANITY_API_READ_TOKEN=...
SANITY_REVALIDATE_SECRET=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Add the same values to Vercel (Preview + Production) when deploying a non-production environment. Do **not** put tokens in `NEXT_PUBLIC_*`.

## 4. CORS / Studio host

In Sanity project settings, add local origin `http://localhost:3000` (and the Vercel preview URL when ready).

## 5. Verify Studio

```bash
pnpm dev
```

Open `http://localhost:3000/studio` — you should land in the Mirori desk (not the setup placeholder).

## 6. Create singleton documents

Open each desk singleton once and publish empty/minimal shells:

- Website Settings
- Navigation
- Footer
- Homepage
- About
- Contact

Then create the four services, three locations, and legal pages (privacy + cookies) as needed. Leave prices empty until approved.

## 7. Optional: draft preview smoke test

1. Create a draft change in Homepage
2. Use Presentation or hit `/api/draft-mode/enable?secret=YOUR_SECRET&redirect=/`
3. Confirm draft content appears
4. Disable via `/api/draft-mode/disable`

## 8. What should not need code changes

- Schema names and singleton IDs
- Query registry and content contracts
- Desk structure
- `mediaRef` / `r2Media` field shapes

## Still pending after connect

- Seed real Mirori-approved copy
- R2 uploader Studio plugin
- Content API route implementations (currently `501`)
- Webhook signature verification + tag revalidation
- `defineLive` + Visual Editing verification
