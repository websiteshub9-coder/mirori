# Old WordPress addresses

Source: the sitemap of the current website (`mirori.co.uk/wp-sitemap-posts-page-1.xml`), read on 24 December 2026. It lists five pages.

| Old address | New address | Status |
| --- | --- | --- |
| `/` | `/` | Same address |
| `/gallery/` | `/gallery` | Same page; only the final slash is removed |
| `/about-us/` | `/about` | Permanent redirect, tested locally |
| `/contact-us/` | `/contact` | Permanent redirect, tested locally |
| `/our-booths/` | `/#experiences` | Permanent redirect, tested locally |

**`/our-booths/`** was read on 24 December 2026. It lists the 360 Video Booth, AI Photo Booth, Wedding Photography, Magic Mirror Booth, Enclosed Booth, Vintage Studio Booth and Branded Corporate Booth, without prices. `/#experiences` is the matching overview on the new site, so the destination is relevant.

**For the client to decide:** the last four booths have no page or description on the new site. They can only be chosen in the enquiry form. If they are still offered, add them in Studio before launch; otherwise remove them from the form.

## How they work

- `next.config.ts` holds the mapping. Query values such as `?utm_source=` are kept.
- `vercel.json` repeats the three with the final slash. Without it Next.js first removes the slash and then redirects, which makes two steps. **Whether Vercel does it in one step must be checked after deployment.** Both ways reach the right page, without a loop.

## Still to check before launch

The sitemap leaves out anything WordPress does not list. Ask the client for one of these:

- a full export of addresses (WordPress → Tools → Export, or an SEO plugin);
- the **Pages** report from Google Search Console;
- old campaign links, QR codes and links in social media profiles.

Images under `/wp-content/uploads/` are not redirected. They stop working when WordPress is switched off.

## After the domain change

```
curl -sI https://mirori.co.uk/about-us/
```

Expect one `308` with `location: /about`. Repeat for each row, then watch **Search Console → Pages → Not found (404)** for a month.
