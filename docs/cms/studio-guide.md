# Studio navigation guide

Studio URL: `/studio` (noindex). Project: `cvubs1pr` · dataset: `production`.

## Navigation

Defined in `src/sanity/structure.ts`. The client guide lists every section: `docs/cms/client-editing-guide.md`.

## Singletons

Fixed document IDs (do not duplicate via Create):

`siteSettings`, `navigation`, `footer`, `homepage`, `aboutPage`, `contactPage`, `equipmentCataloguePage`, `galleryPage`, `reviewsPage`, `faqPage`, `blogIndexPage`

## How to edit common content

### Homepage

1. Open **Homepage**
2. Edit section headings, copy, CTAs, and references inside the **Sections** array
3. Publish

### Services

1. Open **Services**
2. Edit title, short description, hero media, features, process, pricing (POA until approved), FAQs, SEO
3. Publish

### Images

1. Upload the image and add alt text
2. Older hosted files (`r2`) are read-only and only shown where one exists. An upload replaces them

### Gallery items

1. **Gallery → Gallery items → Create**
2. Add media, caption, alt, category, sort order
3. Set **Approval status** to **Approved** before expecting the public site to show it
4. Publish

### Testimonials

1. **Company → Testimonials → Create**
2. Add client name, quote, optional portrait, optional external URL
3. Set ratings only when genuine
4. Set **Approval status** to **Approved**
5. Cards are clickable only when an external URL is set

### Publish vs draft

1. Edit in Studio
2. Keep AI-assisted blog posts marked as drafts until reviewed
3. **Publish** when ready — public site reads published content only
4. Use Presentation / draft mode for unpublished preview

## Content rules for editors

- Do not invent prices, customer reviews, office addresses, or legal claims.
- Prefer Site Settings for email, phone, WhatsApp, and social links.
- Gallery items and testimonials must be **Approved** to appear publicly.
- Legal pages: keep review notes until counsel approves.

## Preview

Presentation Tool is registered. Draft enable uses `/api/draft-mode/enable` (`defineEnableDraftMode`). Disable via `/api/draft-mode/disable`.
