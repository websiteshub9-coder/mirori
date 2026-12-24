# Mirori: live Vercel QA and launch readiness report

## A. Executive summary

| | |
|---|---|
| **Decision for the version live today** | **NOT READY — TECHNICAL ISSUES** |
| **Expected decision once the fixes in section C are deployed and rechecked** | READY FOR CLIENT REVIEW |
| **Moving mirori.co.uk to this site** | Not yet. Demo content, legal pages, email delivery and the Sanity webhook are still open |
| Site tested | https://mirori-kappa.vercel.app/ |
| Deployment | `ebcd578ccca0a5bc3a36d99b6aab4ba7292d7597`. Vercel reported "Deployment has completed" at 10:16 UTC |
| Tested | 24 December 2026, about 10:20 to 11:00 UTC |
| Pages tested | All 21 public pages, at 9 widths (320 to 1920px) |

The site is stable: every public page loads, no page scrolls sideways, and the pages raised no browser errors. Forms, spam protection, the gallery and navigation behave correctly as far as they could be tested without sending an enquiry.

Main findings:

1. **Pages jump while loading (High).** Google Lighthouse measured a layout shift of 0.6 on mobile. Above 0.25 is poor. Fixed in code, not yet live.
2. **Demo content and internal notes are visible to visitors.** This includes five demo reviews, six photo captions and notes on the Reviews and Blog pages.
3. **Search engine addresses redirect.** Every canonical and sitemap address except the homepage pointed to a redirect. Fixed in code, not yet live.
4. **Three pages of the current website would have broken after launch.** Redirects are added in code, not yet live.
5. **Not proven yet:** email delivery, and automatic refresh through the Sanity webhook.

No email was sent, no enquiry was submitted, no Sanity content was changed, and no setting in Vercel, Cloudflare, DNS or WordPress was touched.

## B. Test results

"Live" means tested on the deployed site. "Local" means tested on a production build of the fixed code with demo content.

| Area | Test | Result | Evidence | Required action |
|---|---|---|---|---|
| Deployment | Latest commit deployed | PASS | GitHub shows Vercel success for `ebcd578` | None |
| Deployment | Public pages reachable | PASS | 21 of 21 return 200 (live) | None |
| Deployment | Demo fixture mode off | PASS | Health check: `usingDemonstrationFixtures: false` (live) | None |
| Deployment | Vercel dashboard, build and server logs | NOT TESTED | Dashboard not opened | Look for errors in Vercel logs |
| Environment | Turnstile, Resend, Sanity and webhook secret set | PASS | Presence shown by the health check and endpoint replies (live). Values not viewed | None |
| Environment | Webhook secret matches Sanity | BLOCKED | Needs the Sanity dashboard | Compare the two values |
| Environment | `NEXT_PUBLIC_SITE_URL` | PASS | Canonicals use the Vercel address (live) | Change to the final domain at launch |
| Pages | Content, header, footer, active menu item | PASS | 21 pages (live) | None |
| Pages | Unknown addresses | PASS | 5 of 5 return a real 404 (live) | None |
| Pages | Internal links | PASS | All linked pages exist; no dead `#` links (live) | None |
| Pages | Images | PASS | No broken image on any page after a retest (live). See C12 | Check Vercel image usage |
| Pages | Browser errors | PASS | No script or hydration errors recorded on 21 pages (live) | None |
| Pages | Blog article | NOT TESTED | No article is published | Publish a genuine article, then test |
| Layout | Sideways scrolling | PASS | 21 pages at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920px (live) | None |
| Layout | Stability while loading | FAIL | Lighthouse CLS 0.6 mobile, 0.503 desktop (live) | Deploy fix C1 |
| Layout | Floating buttons | FAIL | Covered "Cookie preferences" in the footer (live) | Deploy fix C6 |
| Interaction | Menu, Escape key, back to top | PASS | Menu tested live; back to top tested local | None |
| Interaction | Gallery open, arrows, Escape, focus return, filters | PASS | Live | None |
| Interaction | Gallery swipe | PASS | Simulated touch (live), not a physical phone | Try once on a phone |
| Interaction | Back and forward keep scroll position | PASS | Live | None |
| Interaction | Reload and `#` link scroll position | NOT TESTED | No reliable result from the test browser | Quick manual check |
| Interaction | WhatsApp and phone links | PASS | Addresses checked, not opened (live) | Confirm the number with the client |
| CMS | Published content shown | PASS | Gallery, FAQs, services, equipment and locations come from Sanity (live) | None |
| CMS | Drafts hidden | PASS | Public query returns 0 drafts; the draft article is not listed (live) | None |
| CMS | Gallery shows only approved photos | PASS | All 11 published photos are approved, so exclusion of others is proven by automated test only | None |
| CMS | Chosen photos first | PASS | The 3 chosen photos appear first, in order (live) | None |
| CMS | Automatic fill and maximum count | PASS | Automated tests only | None |
| CMS | File upload in Studio | NOT TESTED | Would add client content | Test with approval |
| Webhook | Rejects a missing or wrong secret | PASS | 401 for both (live) | None |
| Webhook | Settings in Sanity | BLOCKED | Dashboard needs the owner's login | Check against `docs/cms/connect-sanity.md` |
| Webhook | Publish, webhook, refresh, visible change | NOT TESTED | Needs approval to publish | Approve one labelled test |
| Form | Required fields, email, phone | PASS | Live | None |
| Form | Past event dates | FAIL | 1 January 2020 was accepted by the form (live) | Deploy fix C5 |
| Form | Service preselected from a service page | PASS | AI Photo Booth preselected (live) | None |
| Form | Budget options | PASS | Correct £ formatting (live) | None |
| Form | Invalid, oversized and non-JSON requests | PASS | 422, 413, 415 and 400 (live) | None |
| Form | Hidden trap field and too-fast check | PASS | Both refused (live) | None |
| Form | Turnstile shown on the live address | PASS | Widget displayed normally, so this hostname is allowed (live) | Add the final domains |
| Form | Turnstile refuses missing and fake tokens | PASS | 403 for both (live) | None |
| Form | Genuine visitor passes Turnstile | NOT TESTED | Would lead to a real enquiry | Covered by the email test |
| Form | Loading, success, error, double submit, cooldown, HTML escaping | PASS | Automated tests only | None |
| Email | See section D | NOT TESTED | No email sent | Approve one test |
| SEO | Titles and descriptions | PASS | Present on all 21 pages (live) | Tidy one title, C11 |
| SEO | Canonicals and sitemap | FAIL | 20 of 21 addresses redirect (live) | Deploy fix C2 |
| SEO | Homepage main heading | FAIL | No H1 (live) | Deploy fix C3 |
| SEO | Social sharing images | FAIL | Missing on 7 pages (live) | Upload a default image in Studio |
| SEO | Hidden from search engines before launch | PASS | `noindex` and robots.txt block everything (live) | Remove preview mode at launch |
| SEO | Structured data | PASS | Valid JSON on all pages (live). LocalBusiness is not used because no address is set | See C10 |
| SEO | Old website addresses | FAIL | 3 of 5 had no page | Deploy fix C4 |
| Performance | Homepage, mobile | FAIL | Score 75: LCP 2.4s, TBT 40ms, CLS 0.6 (live) | Deploy fix C1 |
| Performance | Homepage, desktop | FAIL | Score 79: LCP 0.6s, TBT 10ms, CLS 0.503 (live) | Deploy fix C1 |
| Performance | 360 page, mobile | FAIL | Score 77: LCP 2.2s, CLS 0.6 (live) | Deploy fix C1 |
| Performance | Interaction to Next Paint | NOT TESTED | Needs real visitor data | Check after launch |
| Accessibility | Automated score | PASS | 97 homepage, 96 service page (live) | See C9 |
| Accessibility | Text contrast | FAIL | Turquoise on white is 1.64:1; 4.5:1 is needed | Design decision, C9 |
| Accessibility | Form errors tied to fields | FAIL | Not announced with their field (live) | Deploy fix C5 |
| Security | Secrets in public pages and scripts | PASS | None in 6 pages and 18 script files (live) | None |
| Security | Secrets in the public GitHub history | PASS | No key patterns; no `.env.local` ever committed | See C8 |
| Security | Protected endpoints | PASS | Refuse unauthorised calls (live) | None |
| Security | Security headers | FAIL | Only HTTPS enforcement was present (live) | Deploy fix C7 |
| Code | Lint, types, tests, build | PASS | 438 tests pass on the fixed code (local, Node 22; the project asks for Node 26) | None |
| Content | Reviews, legal pages, photos, notes | CLIENT ACTION REQUIRED | Section E | Section E |

## C. Bugs and fixes

"Fixed" means changed in the local project and tested. **None of these fixes is live until it is committed, pushed and deployed.**

### C1. Pages jump while loading — High — Fixed
- **Where:** every page. Worst on the homepage.
- **Reproduce:** run PageSpeed Insights on the homepage or the 360 page.
- **Expected:** layout shift below 0.1. **Actual:** 0.6 on mobile, 0.503 on the desktop homepage.
- **Root cause:** a short loading placeholder let the footer appear on screen, then the page pushed it down. On the homepage, the enquiry form also read the clock during rendering, so Next.js discarded the prepared page and the browser had to rebuild it. That also left a hidden second copy of the content. The WhatsApp pop-up added about 0.1 on phones.
- **Fix:** the page area is always at least one screen tall, the form reads the clock after loading, and the pop-up no longer moves its button.
- **Retest (local):** homepage 0.71 to 0 on mobile and 0.45 to 0.01 on desktop. Other page types tested are 0.

### C2. Canonical and sitemap addresses redirect — Medium — Fixed
- **Where:** all pages except the homepage. Example: the sitemap lists `/about/`, which redirects to `/about`.
- **Expected:** addresses given to Google load directly. **Actual:** they redirect.
- **Root cause:** the code added a trailing slash that the site does not use.
- **Fix:** canonicals, sitemap and structured data now use the real address. Existing tests that expected the old form were corrected.

### C3. Homepage has no main heading — Medium — Fixed
- **Where:** `/`. **Expected:** one H1. **Actual:** none.
- **Fix:** the existing "Premium Event Experiences by Mirori." heading is now the H1. Nothing changes visually.

### C4. Old website addresses would break — Medium — Fixed
- **Where:** `/about-us/`, `/contact-us/`, `/our-booths/` on the current website.
- **Expected:** old links keep working after launch. **Actual:** no matching page.
- **Fix:** permanent redirects to `/about`, `/contact` and `/#experiences`. Please confirm the last one.

### C5. Enquiry form gaps — Medium — Fixed
- **Where:** `/contact` and the homepage form.
- **Reproduce:** choose 1 January 2020 as the event date; or submit an empty form with a screen reader.
- **Actual:** the past date is accepted, and errors are not linked to their fields.
- **Fix:** past dates are refused with a clear message. Errors and required fields are now announced correctly.

### C6. Overlapping buttons, menu focus and a public internal note — Medium — Fixed
- **Where:** all pages.
- **Actual:** the floating buttons covered "Cookie preferences"; the WhatsApp pop-up opened on top of the cookie banner; the menu did not take keyboard focus; and the cookie banner told visitors "final policy wording needs client approval".
- **Fix:** space added under the footer, the pop-up waits for a cookie choice, the menu takes and returns focus, and the note is removed.

### C7. Missing security headers — Low — Fixed
- **Where:** all responses.
- **Fix:** protection added against embedding by other sites, content-type guessing and referrer leaks. Sanity can still show its preview. A full content security policy is a possible later step.

### C8. The GitHub repository is public — Medium — Not changed
- Anyone can read the code and this report. No secrets were found.
- **Recommended:** make it private unless this is intentional. Check that Vercel still has access afterwards.

### C9. Low contrast text — Medium — Not changed
- **Where:** small turquoise labels and links on white, white text on light gradient buttons, and WhatsApp buttons.
- **Recommended:** a darker turquoise for small text. This affects the brand look, so it needs a design decision.

### C10. Structured data improvements — Low — Not changed
- Equipment pages describe an offer without a price, so Google may not show them as products. Location pages have no breadcrumb data. LocalBusiness needs a real business address in Studio.
- CMS text is not escaped inside structured data. Only trusted Studio editors could misuse this.

### C11. Repeated name in a title — Low — Not changed
- The Contact title ends "Mirori | Mirori". Shorten it in Studio.

### C12. Images failed briefly during heavy testing — Low — Not reproduced
- 20 images on three pages failed while pages were being loaded in quick succession. All loaded on retest. The cause was not identified.
- **Recommended:** check the image usage limit in Vercel.

## D. Integration verification

| Integration | In code | On the live site |
|---|---|---|
| Vercel deployment | Verified | Verified: correct commit, all pages served |
| Sanity CMS | Verified | Verified for reading published content. Publishing not tested |
| Sanity webhook | Verified by simulated publish tests | **Configuration unverified.** Only refusal of bad secrets is proven. Publish-to-refresh has not been tested |
| Resend, 1: code | Verified by automated tests | Key and addresses are set |
| Resend, 2: request accepted | Not applicable | **Not tested** |
| Resend, 3: delivered to inbox | Not applicable | **Not tested.** Verification of the `@mirori.co.uk` sender in Resend is also unconfirmed |
| Turnstile | Verified | Verified: displays, and refuses missing and fake tokens. A real pass is not tested |
| Contact form | Verified | Validation verified. Full submission not tested |
| SEO | Fixes ready | Fails until the fixes are deployed |
| Performance | Fixes ready | Fails on layout shift until the fixes are deployed. Speed is good |

`pnpm email:test` sends **one real email** to the enquiry address, marked `[TEST]`. It was not run. It checks sending only, not the website form.

## E. Client action list

These are content or approval tasks, not code defects.

1. **Replace the five demo reviews** (Sophie Williams, Daniel Carter, Olivia Bennett, James Morgan, Amelia Hughes) with genuine ones. Two link to `example.com`, and the photo descriptions say "not a real Mirori client". They should be removed before launch if genuine ones are not ready.
2. **Privacy Policy:** legal review, then replace the visible draft text.
3. **Cookie Policy:** legal review, then replace the visible draft text.
4. **Six gallery photos** (360 glamour, Booth setup detail, Celebration lighting, Crowd energy, Party portraits, Sparkler send-off) publicly say "Demonstration media — replace with Mirori-approved portfolio." Replace the photos or the captions.
5. **Reviews and Blog page introductions** contain internal notes about drafts. Rewrite them in Studio.
6. **Gallery photo "Portrait Image"** needs a proper title and description. Its description is "girl with background text".
7. **Default sharing image and browser icon:** upload in Studio, Website settings.
8. **Business email and address** are empty in Website settings. Supply them if they should be shown.
9. **At least one genuine blog article,** or hide the Blog link until there is one.
10. **Approve** one test enquiry email and one labelled test article.
11. **Approve launch** and the domain change.

### Developer steps at launch
- Set `NEXT_PUBLIC_SITE_URL` to the final domain, and remove `MIRORI_PREVIEW_MODE` only after client approval. Then redeploy.
- Add `mirori.co.uk`, and `www.mirori.co.uk` if used, to the Turnstile hostnames.
- Point the existing Sanity webhook to the final domain. Do not create a second one.

## F. Final launch decision

**NOT READY — TECHNICAL ISSUES**

This applies to the version live on 24 December 2026. After the fixes are deployed and the layout shift is rechecked on the live site, the expected status is **READY FOR CLIENT REVIEW**.

It should not replace the current website until section E is complete, a test enquiry has reached the inbox, and a Sanity publish has been seen to update the live site.

## Limits of this audit
- Not opened: the Vercel, Sanity Manage, Resend and Cloudflare dashboards.
- No physical phones, Safari or Firefox were used.
- Accessibility was checked with automated tools and keyboard tests, not a full screen reader session.
- Lighthouse ran once per page and device, so scores can vary by a few points.
