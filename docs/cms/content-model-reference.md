# Content model reference (Phase 2A)

Sanity is the single content management system for the Mirori website. The frontend must not hardcode business content (prices, reviews, service copy, contact details, gallery items, legal text).

## Document inventory

| Type | Kind | Purpose |
| --- | --- | --- |
| `siteSettings` | Singleton (`siteSettings`) | Brand, contact, socials, default SEO, analytics, cookie consent, global CTA |
| `navigation` | Singleton (`navigation`) | Main nav + header CTA |
| `footer` | Singleton (`footer`) | Footer copy, nav groups, legal links |
| `homepage` | Singleton (`homepage`) | Discriminated page sections |
| `aboutPage` | Singleton (`aboutPage`) | About story, values, approach, services/gallery refs, team |
| `contactPage` | Singleton (`contactPage`) | Contact/enquiry page copy (no secrets) |
| `reviewsPage` | Singleton (`reviewsPage`) | `/reviews/` hero + SEO |
| `faqPage` | Singleton (`faqPage`) | `/faq/` hero + SEO |
| `blogIndexPage` | Singleton (`blogIndexPage`) | `/blog/` listing chrome + SEO |
| `service` | Collection | Four core hire services (+ future). Phase 2C adds `eyebrow`, `secondaryCta`, `enquiryHeading`, `enquiryDescription` for service page heroes/CTAs. |
| `equipmentCataloguePage` | Singleton | `/equipment/` catalogue hero + SEO |
| `equipmentCategory` | Collection | Reusable equipment categories |
| `equipmentItem` | Collection | Equipment & supplies catalogue items |
| `galleryPage` | Singleton | `/gallery/` page hero + SEO |
| `galleryCategory` | Collection | Gallery taxonomy (filters) |
| `galleryItem` | Collection | Approved portfolio entries with mediaRef |
| `testimonial` | Collection | Approved reviews only |
| `faq` | Collection | Global + service-specific FAQs |
| `locationPage` | Collection | London / Manchester / UK Nationwide |
| `blogPost` | Collection | News/articles (+ AI draft flag) |
| `blogCategory` | Collection | Blog taxonomy |
| `legalPage` | Collection | Privacy / cookie policies |

Business information is integrated into `siteSettings` (no separate duplicate `businessInformation` document).

## Object inventory

| Type | Purpose |
| --- | --- |
| `seo` | Meta + OG title/description/image + canonical + noIndex |
| `cta` | Label, href, style, new-tab |
| `r2Media` | Cloudflare R2 metadata reference |
| `mediaRef` | R2 **or** Sanity asset (dev) — one content contract |
| `link` | Internal path / external URL |
| `navItem` | Nav label, href, visibility, nested children |
| `socialLink` | Platform + URL |
| `businessAddress` | Optional address / display text |
| `openingHours` | Day + hours |
| `pricingInfo` | Price / POA / label / explanation |
| `specificationItem` | Label/value equipment specifications |
| `featureItem` / `stepItem` / `valueItem` / `teamMember` | Reusable structured items |
| `richText` / `richTextSimple` | Portable Text |
| `cookieConsent` / `analyticsConfig` | Consent + public analytics IDs only |
| `footerNavGroup` | Footer link groups |

## Homepage sections

Discriminated object types (array on `homepage.sections`):

1. `heroSection` — includes `polaroids[]` (`polaroidFrame` slots) + optional `trustItems`
2. `servicesOverviewSection`
3. `featuredGallerySection`
4. `testimonialsSection`
5. `eventTypesSection`
6. `howItWorksSection`
7. `whyChooseSection`
8. `featuredEquipmentSection`
9. `faqPreviewSection`
10. `ctaBannerSection`
11. `richTextSection`

Each section supports visibility, heading, description, optional CTA, and type-specific fields. Frontend rendering uses `src/sanity/sections/registry.ts` — unknown `_type` values are never rendered.

## Relationships

```
siteSettings ← footer/contact (prefer settings for contact/social)
service ←→ faq, testimonial, equipmentItem, galleryItem
equipmentItem → equipmentCategory, equipmentItem (related), service
equipmentCataloguePage → (singleton page content for /equipment/)
galleryItem → galleryCategory, service
blogPost → blogCategory, service, blogPost
locationPage → service, faq
homepage sections → service | galleryItem | equipmentItem | testimonial | faq
```

References that may be deleted are marked `weak: true` where appropriate. Query projections use `->` and the frontend must tolerate `null` for missing refs.

## Shared gallery data (Phase 2E)

`galleryItem` is the single source of truth for:

1. `/gallery/` portfolio page
2. Homepage `featuredGallerySection`
3. Service-page related work galleries
4. Future gallery JSON feeds

Only `approvalStatus == "approved"` items appear publicly. Categories are Sanity-managed (`galleryCategory`) and drive filters. The `galleryPage` singleton controls `/gallery/` hero/SEO. Fixtures require `NODE_ENV=development` **and** `MIRORI_USE_DEV_FIXTURES=true`.

No individual gallery detail routes in Phase 2E — the lightbox viewer is the primary interaction. Video entries need a poster for reliable grid display; playback uses the media public URL with native controls (no Stream/transcoding).

## Shared equipment data (Phase 2D)

`equipmentItem` is the single source of truth for:

1. `/equipment/` catalogue
2. `/equipment/[slug]/` detail pages
3. Homepage `featuredEquipmentSection`
4. Service-page related equipment (Events - Exhibitions - Occasions Hire Equipment)
5. Future `/api/content/equipment` JSON feed

Do not duplicate item copy into homepage or service fixtures. Development fixtures keep one `devEquipmentDetailsFixture` / `devEquipmentFixture` set and reference it everywhere. Fixtures require `NODE_ENV=development` **and** `MIRORI_USE_DEV_FIXTURES=true` — production never falls back silently.

This catalogue is **enquiry-led**, not ecommerce: no cart, checkout, or payments. Enquiry CTAs use `/contact/?item=<slug>`.

## Pricing rules

- Prices are CMS-editable via `pricingInfo`.
- Empty pricing is valid until Mirori approves content.
- `priceOnRequest` and numeric `price` are mutually exclusive.
- Never invent prices in code, fixtures, or seed data.

## Media / R2

- Production media: `r2Media` via `mediaRef.source = "r2"`.
- Development: optional Sanity image via `mediaRef.source = "sanity"`.
- Custom Studio → R2 uploader is **not** in Phase 2A.
- Field names stay compatible with `R2MediaAsset` (`src/lib/media/types.ts`).

## AI / automation compatibility

- `blogPost.aiGeneratedDraft` marks AI-assisted drafts; keep unpublished until review.
- Structured JSON APIs are scaffolded under `/api/content/*` (still `501` until Phase 2B wiring).
- Do not expose private Sanity tokens.
- Future webhooks: `/api/webhooks/sanity` + `/api/revalidate` (prepared, not live).
