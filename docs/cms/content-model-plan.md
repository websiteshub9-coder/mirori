# Content model plan

## Phase 2A status

Production-oriented Sanity content architecture is implemented: documents, objects, discriminated homepage sections, Studio desk, validation, typed queries, draft-mode routes, and documentation.

See:

- [content-model-reference.md](./content-model-reference.md)
- [section-architecture.md](./section-architecture.md)
- [studio-guide.md](./studio-guide.md)
- [draft-preview-architecture.md](./draft-preview-architecture.md)
- [connect-sanity.md](./connect-sanity.md)

## CMS-first rule

Do not hardcode business prices, service descriptions, gallery items, testimonials, or contact details in page components. Components receive structured content from Sanity via `src/sanity/lib/content.ts` and the GROQ registry.

## Document types

| Type | Purpose | Phase 2A |
| --- | --- | --- |
| `siteSettings` | Global brand/contact/SEO/consent | Complete schema + query |
| `navigation` | Header/nav + CTA | Complete schema + query |
| `footer` | Footer groups + legal links | Complete schema + query |
| `homepage` | Typed section builder | Complete schema + query |
| `service` | Hire services + pricing + relations | Complete schema + query |
| `equipmentItem` | Equipment catalogue | Complete schema + query |
| `galleryCategory` | Gallery taxonomy | Complete schema + query |
| `galleryItem` | Gallery entries (`mediaRef`) | Complete schema + query |
| `testimonial` | Approved reviews only | Complete schema + query |
| `faq` | FAQs (rich text answers) | Complete schema + query |
| `aboutPage` | About content | Complete schema + query |
| `contactPage` | Contact/enquiry copy | Complete schema + query |
| `locationPage` | London / Manchester / UK-wide | Complete schema + query |
| `blogPost` | Articles (+ AI draft flag) | Complete schema + query |
| `blogCategory` | Blog taxonomy | Complete schema + query |
| `legalPage` | Privacy / cookies | Complete schema + query |

## Object types

| Type | Purpose |
| --- | --- |
| `seo` | Meta + Open Graph |
| `cta` | Calls to action |
| `r2Media` | Cloudflare R2 media metadata |
| `mediaRef` | R2 or Sanity-dev media |
| `link` / `navItem` / `socialLink` | Linking |
| `pricingInfo` | Editable pricing |
| `richText` / `richTextSimple` | Portable Text |
| Section objects | Homepage builder types |

## Homepage editor

Supported now:

- Section visibility
- Section ordering (array drag-and-drop)
- Editable text/images/CTAs
- Reusable typed section types
- Preview architecture prepared (credentials pending)

## Next (not Phase 2A)

- Phase 2B page UI consuming these contracts
- R2 Studio uploader
- Live Presentation verification
- Content API implementations
