# Old WordPress addresses

Source: the sitemap of the current website (`mirori.co.uk/wp-sitemap-posts-page-1.xml`), read on 24 December 2026. It lists five pages.

| Old address | New address | Status |
| --- | --- | --- |
| `/` | `/` | Same address |
| `/gallery/` | `/gallery` | Same page; only the final slash is removed |
| `/about-us/` | `/about` | Permanent redirect, tested live |
| `/contact-us/` | `/contact` | Permanent redirect, tested live |
| `/our-booths/` | `/#experiences` | Permanent redirect, tested live |

**`/our-booths/`** was read on 24 December 2026. It lists the 360 Video Booth, AI Photo Booth, Wedding Photography, Magic Mirror Booth, Enclosed Booth, Vintage Studio Booth and Branded Corporate Booth, without prices. `/#experiences` is the matching overview on the new site, so the destination is relevant.

**For the client to decide:** the last four booths have no page or description on the new site. They can only be chosen in the enquiry form. If they are still offered, add them in Studio before launch; otherwise remove them from the form.

## How they work

- `next.config.ts` holds the mapping. Query values such as `?utm_source=` are kept.
- **Checked live on 24 December 2026:** without a final slash each takes one step. With it, as WordPress wrote them, each takes two: the slash is removed first. Both reach the right page, without a loop, and search engines follow two steps. The setting that would avoid it stops the site cleaning its own links, so it is not used.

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

Expect a `308` to `/about-us`, and from there a `308` to `/about`. Repeat for each row, then watch **Search Console → Pages → Not found (404)** for a month.
