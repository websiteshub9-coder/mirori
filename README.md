# Mirori Website

Production foundation for the Mirori website redesign (Phase 1).

**Live WordPress site is untouched.** This codebase is an independent Next.js application. No DNS, nameserver, or production domain changes are made in Phase 1.

## Stack

- **Next.js** (App Router) + React + TypeScript + Tailwind CSS
- **Sanity.io** for CMS (Studio at `/studio`)
- **Cloudflare R2** for media binaries (architecture prepared; credentials later)
- **Vercel** for hosting (GitHub-connected; not connected to production domain yet)
- **pnpm** package manager

There is **no separate backend server**. Route Handlers and Server Actions run as Vercel Functions inside this app.

## Quick start

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Local development server |
| `pnpm build` | Production build |
| `pnpm start` | Serve production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript `--noEmit` |
| `pnpm test` | Vitest unit tests |
| `pnpm format` | Prettier write |

## Phase 1 scope

Implemented:

- Application scaffold and folder architecture
- Brand design tokens
- Sanity integration boundaries + initial schemas
- R2 media architecture (docs + validation helpers; no live bucket)
- API route shells (`/api/health` live; others return 501)
- SEO/AI foundations (`metadata`, `sitemap`, `robots`, `llms.txt`)
- Testing and quality scripts
- Architecture documentation

Not in Phase 1:

- Homepage / service page designs
- Live Sanity project connection
- Live R2 bucket / `media.mirori.co.uk` DNS
- Payments, booking, chatbots, MCP server
- WordPress migration or DNS cutover

## Documentation

- [Architecture overview](docs/architecture/overview.md)
- [Folder structure](docs/architecture/folder-structure.md)
- [Technical decisions](docs/architecture/technical-decisions.md)
- [Sanity architecture](docs/cms/sanity-architecture.md)
- [Content model plan](docs/cms/content-model-plan.md)
- [R2 media architecture](docs/media/r2-architecture.md)
- [API architecture](docs/api/api-architecture.md)
- [Vercel setup](docs/deployment/vercel-setup.md)
- [Environment variables](docs/deployment/environment-variables.md)
- [WordPress migration plan](docs/migration/wordpress-migration-plan.md)
- [Ownership and access](docs/handover/ownership-and-access.md)

## Manual account steps (required later)

1. Create a Sanity project and add `NEXT_PUBLIC_SANITY_PROJECT_ID` / dataset / tokens.
2. Create Cloudflare R2 bucket + API tokens (dedicated media phase).
3. Create GitHub repo (private) and Vercel project — preview deploys only until cutover.
4. Do **not** point `mirori.co.uk` or change DNS until migration is approved.
