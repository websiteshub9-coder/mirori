# Ownership and access

## Accounts requiring client / stakeholder authorization

| System | Who must authorize | When |
| --- | --- | --- |
| Sanity project | Mirori / agency admin | Before Studio content work |
| Cloudflare (R2 + media domain) | Mirori Cloudflare admin | Dedicated media phase |
| GitHub private repository | Repo owner | Before team collaboration / Vercel |
| Vercel project | Deploy owner | Before preview/production hosting |
| Google Analytics / Search Console | Mirori marketing owner | Analytics phase |
| Email provider | Mirori ops owner | Enquiry phase |
| DNS (`mirori.co.uk`, `media.mirori.co.uk`) | Domain admin | Migration / media domain phases only |

## Access principles

- Least privilege tokens
- Separate preview vs production secrets where practical
- Editors use Sanity roles; developers use GitHub/Vercel
- No shared personal API keys in chat or commits

## Handover artefacts (growing)

- This repository + docs
- `.env.example` (names only)
- OpenAPI skeleton
- Content model plan
- Media architecture plan
