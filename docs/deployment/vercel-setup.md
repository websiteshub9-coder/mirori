# Vercel setup

## Status

Project is Vercel-ready as a single Next.js app. **Production domain is not connected in Phase 1.**

## Recommended setup (manual)

1. Push this repository to GitHub (`websiteshub9-coder/mirori`, branch `main`)
2. Import the repo in Vercel as one Next.js project
3. For the first client review deploy, set `MIRORI_PREVIEW_MODE=true` (see `docs/VERCEL_DEPLOYMENT.md`)
4. Add remaining environment variables per `docs/deployment/environment-variables.md` as integrations go live
5. Keep Production URL on a Vercel subdomain until cutover is approved
6. Do **not** attach `mirori.co.uk` or change DNS yet

## Runtime notes

- Framework preset: Next.js (`vercel.json` sets `framework: "nextjs"`)
- Install command: `pnpm install` (pnpm via `packageManager`)
- Build command: `pnpm build`
- Node.js: `26.x` (pinned via `package.json` `engines.node` for current Vercel)
- Output Directory: leave unset — never `dist` for this Next.js app
- Output: Next.js default (no separate backend service)

## Environments

| Environment | Use |
| --- | --- |
| Development | Local `.env.local` |
| Preview | PR / branch deploys |
| Production | Only after migration approval |

## Sanity + R2 on Vercel

- Add Sanity public IDs to all environments that need Studio/content
- Add R2 secrets only to environments that perform uploads
- Never expose R2 or Sanity write tokens to the browser
