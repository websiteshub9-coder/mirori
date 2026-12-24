# Reading Mirori content

There are two ways. **Use the website's own API unless you need something it does not offer.**

| | Website API | Sanity API |
| --- | --- | --- |
| Address | `/api/public/v1/…` | `https://cvubs1pr.apicdn.sanity.io/…` |
| Format | Fixed and documented | The CMS structure, which can change |
| Unapproved photos and reviews | Removed | **You must filter them out yourself** |
| Description | `docs/api/openapi.yaml` | This page |

## Project

- Project ID `cvubs1pr`, dataset `production`, API version `2025-01-01`. These are public identifiers, not secrets.
- The dataset is **public**: anyone can read published documents without a token. Never put private notes, customer details or unannounced plans in a published document, even in a field the website does not show.

## Drafts

Drafts have IDs beginning with `drafts.` (or `versions.` for releases). They are returned only with a token. The website uses one for the Studio preview and never sends it to a browser. **Never give a token to an outside system or put it in a web page.** Add `perspective=published` to every query.

## Example

```
curl -G "https://cvubs1pr.apicdn.sanity.io/v2025-01-01/data/query/production" \
  --data-urlencode 'perspective=published' \
  --data-urlencode 'query=*[_type == "service"] | order(sortOrder asc){ title, "slug": slug.current, shortDescription, pricing }'
```

`apicdn` answers are cached for a short time. The hourly and monthly limits depend on the Sanity plan.

## Queries

Services:

```groq
*[_type == "service" && defined(slug.current)] | order(sortOrder asc){ _id, title, "slug": slug.current, shortDescription, pricing }
```

Equipment that can be hired:

```groq
*[_type == "equipmentItem" && availability != "unavailable"] | order(sortOrder asc){ _id, title, "slug": slug.current, shortDescription, availability, pricing, "category": category->title }
```

Locations:

```groq
*[_type == "locationPage" && defined(slug.current)] | order(sortOrder asc){ title, "slug": slug.current, summary }
```

FAQs, with the answer as plain text:

```groq
*[_type == "faq"] | order(sortOrder asc){ question, "answer": pt::text(answer), category }
```

Gallery, approved photos only:

```groq
*[_type == "galleryItem" && approvalStatus == "approved"] | order(sortOrder asc){ title, caption, "image": media.sanityImage.asset->url, "alt": media.sanityImage.alt }
```

Articles with a publication date:

```groq
*[_type == "blogPost" && defined(publishedAt)] | order(publishedAt desc){ title, "slug": slug.current, excerpt, publishedAt }
```

`pricing.priceOnRequest: true`, or no `price`, means there is no public price. Never show it as zero. The queries the website uses are in `src/sanity/queries/`.

## AI systems

- `/llms.txt` is a short overview, `/api/openapi` describes the API, and `/api/public/v1/*` gives the data.
- An assistant should send people to `/contact`. It must not use the website form's endpoint, which needs a human check.
- Creating enquiries from another system needs a key; see `docs/integrations/webhooks.md`.
- A chatbot, a booking agent and an MCP server are outside the agreed scope.

## AI-assisted drafts in Studio

An editor can choose **Write with AI** in the document menu for articles, services, equipment, questions, photos and the search texts of the main pages.

- It uses Sanity's Agent Actions with the editor's own sign-in. There is no separate AI account or key.
- It uses **AI credits** from the client's Sanity plan. Check the current allowance and price at [sanity.io/pricing](https://www.sanity.io/pricing), get approval, then set `NEXT_PUBLIC_MIRORI_AI_DRAFTS=true` and redeploy.
- The editor writes notes, checks and edits the suggestion, and adds it to the **draft**. Publishing remains a separate step by a person. Articles are marked “AI draft” in the list.
- It cannot see photos. For alt text, the editor describes the photo first.
- It is told to use only the notes, but AI can still be wrong. A person must check every fact.
- It is not offered for policies or reviews.
- **It has been tested with a simulated Sanity service only.** Try it once with the client's plan before relying on it.
