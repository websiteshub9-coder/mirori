# Studio navigation guide

Studio URL: `/studio` (noindex). Until `NEXT_PUBLIC_SANITY_PROJECT_ID` is set, the Studio client shows setup guidance.

## Desk structure

- **Start here** — shortcuts to settings, homepage, navigation, footer
- **Website Settings** — global brand/contact/SEO/consent
- **Homepage** — section builder
- **Website Pages** — About, Contact, Reviews, FAQ, Privacy & Cookie Policies
- **Services**
- **Equipment & Supplies** — Catalogue page, Categories, Equipment items
- **Gallery** — Gallery page, Categories, Gallery items
- **Reviews & Testimonials**
- **FAQs**
- **Blog & News** — Posts, Categories
- **Locations**
- **Navigation & Footer**

## Singletons

These use fixed document IDs and are hidden from the global Create menu:

`siteSettings`, `navigation`, `footer`, `homepage`, `aboutPage`, `contactPage`, `equipmentCataloguePage`, `galleryPage`, `reviewsPage`, `faqPage`, `blogIndexPage`

Open them from the desk — do not create duplicates.

## Publishing workflow

1. Edit content in Studio.
2. Keep AI-assisted blog posts marked `AI-generated draft` until reviewed.
3. Publish when ready.
4. Public site reads **published** content only.
5. Draft preview requires read token + draft-mode secret (see draft/preview docs).

## Content rules for editors

- Do not invent prices, customer reviews, office addresses, or legal claims.
- Prefer Site Settings for email, phone, WhatsApp, and social links.
- Gallery items should be **Approved** before they appear publicly.
- Testimonials should be **Approved** before they appear publicly.
- Legal pages: mark internal review notes until counsel approves.

## Preview status

Presentation Tool is registered in Studio config. Live visual preview is **not verified** until Sanity credentials are connected and draft-mode is tested.
