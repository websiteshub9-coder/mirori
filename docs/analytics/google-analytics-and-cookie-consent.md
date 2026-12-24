# Google Analytics and cookie consent

## Switch on Google Analytics

1. In Google Analytics, open **Admin → Data streams**, choose the website and copy the **Measurement ID** (`G-…`).
2. In Vercel, open **Settings → Environment Variables** and add `NEXT_PUBLIC_GA_MEASUREMENT_ID` with that value, for **Production** only.
3. **Redeploy.**

The Measurement ID is public. Anyone can see it in the page, and it gives no access to the account. No code change is needed, now or when the ID changes.

Analytics stays off while `MIRORI_PREVIEW_MODE=true`, on Vercel preview deployments and on a developer's computer. To test before launch, add `MIRORI_ANALYTICS_IN_PREVIEW=true`, redeploy, and remove it afterwards.

### Settings to change in Google Analytics

Under **Admin → Data streams → Enhanced measurement**, switch **off**:

- **Page views → Page changes based on browser history events.** The website reports these itself. Leaving it on counts pages twice.
- **Scrolls**, **Outbound clicks** and **Form interactions**, for the same reason.

Then mark `generate_lead` as a **key event**.

### Check that it works

1. Open the live site in a private window and choose **Accept**.
2. In Google Analytics, open **Reports → Realtime**. Your visit appears within a minute or so.
3. For details, install Google's **Tag Assistant**, connect it to the site and open **Admin → DebugView**.
4. Choose **Cookie preferences** at the bottom of the site, switch Analytics off and save. No more events should arrive.

## What visitors can do

Accept all, reject, or choose. The choice can be changed at any time with **Cookie preferences** at the bottom of every page.

| Situation | What the website does |
| --- | --- |
| No choice yet | Requests nothing from Google and sends nothing |
| Rejected | The same |
| Analytics accepted | Loads Google's script once and sends the events below |
| Withdrawn later | Stops at once, tells Google consent is denied, deletes the `_ga` cookies |
| Banner switched off in Sanity | Analytics stays off for everyone, because nobody can agree |

This is Google's “basic” consent mode. `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization` start as **denied**. Analytics consent controls the first; Marketing consent controls the other three. “Cookieless pings” are not used.

The choice is stored in the visitor's own browser for a year. **Changing the banner's wording never asks visitors again.** If the cookies themselves change, a developer raises `CONSENT_VERSION` in `src/lib/analytics/consent.ts`, and everybody is asked again.

## Events

| Event | When | Details sent |
| --- | --- | --- |
| `page_view` | A page opens, including moves within the site | Address without private values, title |
| `service_page_view` | A service page opens | Service |
| `scroll_depth` | 25, 50, 75 and 90% of a page | Percentage, page |
| `service_enquiry_click` | An enquiry link for a service | Service, area of the page |
| `form_start` | First typing in a form | Which form |
| `form_submit` | A complete form is sent | Which form |
| `generate_lead` | The enquiry was received (repeats are not counted) | Form, service, whether equipment was chosen |
| `phone_click`, `whatsapp_click`, `email_click` | A contact link | Area of the page |
| `gallery_item_open` | A photo is opened | Photo ID |
| `gallery_item_view` | A photo is seen in the large view | Photo ID |
| `gallery_navigation` | Next or previous photo | Direction |
| `primary_navigation_click`, `footer_navigation_click` | A menu or footer link | Destination page |
| `outbound_link_click` | A link to another website | That site's domain |

Names, email addresses, phone numbers, addresses and messages are never sent. Each event has a fixed list of allowed details, anything that looks like an email address or phone number is dropped, and page addresses keep only marketing tags such as `utm_source`.

## Developers

- `src/lib/analytics/events.ts` is the only file that talks to Google. Add an event and its allowed details there.
- `src/lib/analytics/interactions.ts` counts link clicks for the whole site. Components must not count their own links as well.

## What this does not settle

A banner does not make a website compliant by itself. The client still needs:

- a Privacy Policy and a Cookie Policy approved by a legal adviser, naming Google Analytics and the cookies `_ga` and `_ga_<ID>`;
- a decision on data retention and data sharing in Google Analytics;
- a check that the published wording matches the behaviour described here.
