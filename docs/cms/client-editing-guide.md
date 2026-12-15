# Mirori CMS — Client editing guide

Studio address (local): [http://localhost:3000/studio](http://localhost:3000/studio)  
Project: `cvubs1pr` · Dataset: `production`

Sign in with the Sanity account that has access to the Mirori project (Google, GitHub, or email).

## 1. Open Studio

1. Go to `/studio`
2. Choose a login provider
3. You should see **Mirori Content** with groups such as Website settings, Homepage, Services, Gallery

## 2. Edit homepage headings and text

1. Open **Homepage**
2. You should see **Mirori Homepage** with sections in this live layout order:
   - **Primary service panels** (includes the scrolling services marquee)
   - **Brand intro** (Premium Event Experiences typewriter + studio scene)
   - Orbit → Gallery → Why Mirori → Testimonials → Enquiry
3. Expand a section → edit **Section heading** and **Supporting text**
4. Click **Publish**
5. Hard-refresh the public homepage (`/`). Locally, published changes should appear after refresh. On the live site, the Sanity webhook must be configured so Publish updates the site without a redeploy.

The website enforces that live order even if Studio order drifts. Keep the optional **Hero collage** on **Show on website = off** unless you deliberately want it on the page.

**Fallback hero image** and **Why Mirori → Supporting media** are optional — leave them blank unless you need them.

## 3. Replace homepage images

1. In **Homepage → Hero collage → Hero collage photos**
2. Open a Polaroid frame → **Photo** → keep source as **Sanity upload**
3. Upload a new image and set **Alt text**
4. To change the four big panels, edit each **Service** document’s hero image (or swap which services are linked in Primary service panels)
5. Publish

Tip: use separate photos for each frame (do not upload one pre-made collage).

## 4. Edit service pages

1. Open **Services**
2. Choose a service (e.g. 360 Photo Booth Hire)
3. Edit title, short description, hero image, features, process, pricing (POA until approved), SEO
4. Publish → check `/experiences/...`

## 5. Add gallery images

1. **Gallery → Gallery items → Create**
2. Upload media, add caption and alt text
3. Assign a category and sort order
4. Set **Approval status** to **Approved**
5. Publish → check `/gallery/`

## 6. Add testimonials

1. **Company → Testimonials → Create**
2. Add client name, quote, optional portrait and company
3. Only add a star rating when it is genuine
4. Optional external URL makes the card clickable
5. Set **Approval status** to **Approved** only for real client reviews
6. Publish

Demo drafts named `[Demo] …` must not be published as real reviews.

## 7. Manage equipment

1. **Equipment → Categories / Equipment items**
2. Edit names, images, descriptions, specifications
3. Keep pricing as **Price on request** unless Mirori has approved a figure
4. This is not an online shop

## 8. Edit FAQs

1. **Company → FAQs** for individual questions
2. **Company → FAQ page** for the page heading and intro

## 9. Publish blog posts

1. **Blog → Blog posts**
2. Write the article, add image and categories
3. Set a **Published at** date only when ready to go live
4. Draft demo posts stay unpublished until rewritten

## 10. Update contact information

1. Prefer **Website settings → Site settings** for phone, WhatsApp and social links
2. **Contact and legal → Contact page** for form headings and success messages

## 11. Edit navigation and footer

1. **Website settings → Navigation**
2. **Website settings → Footer**
3. Publish, then refresh the website

## 12. Manage SEO

On each page document, open the **SEO** group:

- SEO title / meta description
- Open Graph fields
- Canonical path where shown
- noIndex for draft legal pages until counsel approves

## 13. Save / Draft vs Publish

- **Save** / auto-save keeps a draft
- **Publish** makes content visible on the public website
- Unpublished drafts are not shown to ordinary visitors

## 14. Preview unpublished changes

Use Studio **Presentation** (when configured) or ask a developer to open draft mode. Public visitors must never see drafts.

## Important content rules

- Do not invent prices, fake reviews, office addresses or legal claims
- Gallery demonstration media should be replaced with Mirori-approved portfolio
- Legal pages remain drafts until counsel reviews them
