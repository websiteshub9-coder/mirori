# Contract completion report

**Updated:** 24 December 2026, after the final completion pass.

**Scope checked against:** the written contract brief. The original proposal was not available, so a promise that appears only there is not covered.

**Live:** commit `0549481` is on `https://mirori-kappa.vercel.app` in client preview mode. The final pass (leads, readability, offers, documents) is later than that and is live only after the next push.

## Status

“Live” means checked on the deployed site. “Local” means automated tests and a real browser, with outside services simulated.

| Requirement | Status | Evidence | Still needed |
| --- | --- | --- | --- |
| Pages, navigation, responsive layout | Complete | Live: 21 pages answer 200 with one main heading. Local: 14 pages at 9 widths | – |
| Layout shift | Complete | Live: 0 on PageSpeed mobile, was 0.6. Performance 93, was 75 | – |
| Accessibility | Complete for automated checks | Local: no WCAG A/AA violations on 15 pages at 2 widths | Contrast fix goes live with the next push |
| Enquiry forms, spam check, duplicates | Complete | Local: every outcome on both forms | One approved live enquiry |
| `form_submit`, `generate_lead` | Complete | Local: exactly once, never for a refusal | – |
| Google Analytics, 16 events | Complete in code | Local, with Google simulated | Measurement ID; Realtime at launch |
| Cookie consent, privacy | Complete | Local browser tests | – |
| Privacy Policy and Cookie Policy | Complete, editable in Sanity | 20 and 11 sections; local browser and publish tests | Business facts and legal approval |
| Cookie banner text in Sanity | Complete | Local publish tests | – |
| Homepage enquiry text in Sanity | Complete | Local publish tests | – |
| Search Console support | Complete in code | Tag tested | Client account at launch |
| Old WordPress addresses | Complete | Live: right destination, no loop | Full address export |
| robots, sitemap, llms.txt, structured data, metadata | Complete | Live | Prices and business address, if public |
| Public read API, five endpoints | Complete | Live: 200, no drafts, bad input refused | – |
| Enquiry API for other systems | Complete, switched off | Live: closed (503) | Key and a shared rate limiter |
| Outgoing enquiry webhook | Complete in code | Local: signed, retried, minimal data | Address and secret |
| `blog.published`, `gallery.published`, `offer.published` | Complete in code | Local | Address and secret; launch |
| Offers | Complete | Local: dates, empty page, publish | Offers, if wanted |
| Sanity publish refresh | Complete | Local; reported as configured by the developer | One approved live publish |
| OpenAPI and Sanity API documents | Complete | Valid (Redocly) | – |
| AI-assisted drafts | Complete in code, switched off | Tests only. **Never run against Sanity** | Approval to use AI credits, then a trial |
| Editing guide, written tutorials, agenda, checklists | Complete | `docs/cms`, `docs/handover` | – |
| Tutorial videos, handover call | **Not done** | Plan and scripts are ready | Record and hold them |

## Fixed in the final pass

1. **Lost leads.** If the server accepted an enquiry but its reply was lost, the visitor’s retry was treated as a repeat and the lead was never counted. Both forms now share one tested rule.
2. **Unreadable text.** Small turquoise text on white had a contrast of 1.64, and white text on the turquoise buttons the same. The minimum is 4.5. Small text now uses a darker turquoise, and button text is dark navy.
3. **The older FAQ endpoint** gave no answer when the answer had formatting.
4. **Studio’s “shown on” link** for policies under `/legal/` opened a page that does not exist.
5. **A redirect setting in `vercel.json`** had no effect on Vercel and was removed.
6. **Both policies were set-up notes** marked as drafts. Complete policies now ship with the website and are used until the client publishes text in Sanity.
7. **The contact form linked to a missing page** on the old website, and the homepage form had no privacy link.
8. **The cookie banner made “Accept” more prominent than “Reject”.** Both now look the same.

## Known limits

- Old addresses ending in a slash take two redirect steps. Search engines follow this.
- Outgoing webhooks are tried twice, not queued. The enquiry email is the record.
- An article or offer that starts in the future is not announced on its start day.
- The pause between enquiries is kept in memory per server. Turnstile is the spam protection.
- Button text reaches about 3.6 at the darkest end of the gradient, where only the arrow normally sits.
- `public/llms.txt` is no longer served. It was kept because nothing is deleted without permission.
- No physical phone, Safari or Firefox was used.

## Where to look next

- Client: [action checklist](../handover/client-action-checklist.md) and [editing guide](../cms/client-editing-guide.md)
- Handover: [tutorials and agenda](../handover/tutorials-and-handover-plan.md), [accounts](../handover/ownership-and-access.md)
- Settings: [environment variables](../deployment/environment-variables.md)
