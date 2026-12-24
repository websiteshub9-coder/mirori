# Webhooks and integrations

Everything here is optional and off until it is configured. The enquiry email does not depend on any of it.

| Direction | Purpose | Status without configuration |
| --- | --- | --- |
| Website → Zapier, Make, n8n, CRM | New enquiry | Not sent; health check shows `enquiryWebhook: pending` |
| Website → automation tool | New article or photo | Not sent; health check shows `contentWebhook: pending` |
| Approved system → website | Create an enquiry | Refused with 503 |
| Sanity → website | Refresh pages after a publish | See `docs/cms/connect-sanity.md` |

## Send new enquiries to another system

1. In the receiving tool, create a webhook and copy its `https://` address.
2. In Vercel, add `MIRORI_ENQUIRY_WEBHOOK_URL` with that address and `MIRORI_WEBHOOK_SECRET` with a long random value. Both are needed.
3. Redeploy, then send one test enquiry.

The event is sent after the visitor has their answer, so a slow tool never holds up the form. It waits 5 seconds and tries once more after a timeout or server error. It is **not** a guaranteed queue: if the tool stays down, the event is lost, and the enquiry email remains the record.

```json
{
  "id": "evt_40c50ee0cc3857da568aa4e21ee6b374",
  "type": "enquiry.created",
  "version": "1",
  "occurredAt": "2027-01-15T10:00:00.000Z",
  "data": {
    "reference": "MIR-20270115-91E1B0",
    "source": "website",
    "enquiry": { "name": "Alex Example", "email": "alex@example.com", "serviceInterest": "360-photo-booth-hire" }
  }
}
```

Name, email, phone, service, event date and event type are sent when given. To send more, list the fields in `MIRORI_ENQUIRY_WEBHOOK_FIELDS`: `eventLocation`, `venueName`, `guestCount`, `hireDuration`, `budgetRange`, `discoverySource`, `equipmentSlug`, `message`, `privacyConsentAt`. Send only what the tool needs, and mention the tool in the Privacy Policy.

## Announce new articles, photos and offers

For preparing social posts. **The website never posts to a social account.** Set up the tool so that a person approves each post.

1. Add `MIRORI_CONTENT_WEBHOOK_URL` and `MIRORI_WEBHOOK_SECRET` in Vercel, and redeploy.
2. The existing Sanity webhook must be working. Do not create a second one.
3. To also announce photos that are approved *after* they were first published, change that webhook's projection to:

   ```groq
   {
     _type, _id, "slug": slug.current,
     "becamePublic": delta::operation() == "update" && (
       (_type == "galleryItem" && before().approvalStatus != "approved" && after().approvalStatus == "approved") ||
       (_type == "blogPost" && !defined(before().publishedAt) && defined(after().publishedAt))
     )
   }
   ```

| Event | Sent when |
| --- | --- |
| `blog.published` | An article with a publication date is first published |
| `gallery.published` | An approved photo is first published, or approved later (step 3) |
| `offer.published` | An offer that is running today is first published. An offer with a later first day is **not** announced on that day |

Each event has the content ID, type, title, page address (`slug`), full link and approved image. Edits, deletions, drafts and unapproved photos send nothing. Nothing is sent while `MIRORI_PREVIEW_MODE=true`, because the links would point to the preview site.

An article with a **future** date is announced when it is published, not on that date.

## Check that an event is genuine

| Header | Contents |
| --- | --- |
| `X-Mirori-Event`, `X-Mirori-Event-Id` | Type and ID. The ID is also sent as `Idempotency-Key` |
| `X-Mirori-Timestamp` | Seconds since 1970 |
| `X-Mirori-Signature` | `sha256=` + hex HMAC-SHA256 of `timestamp + "." + raw body`, with `MIRORI_WEBHOOK_SECRET` |

1. Refuse a timestamp more than five minutes old.
2. Calculate the signature over the **raw** body and compare it.
3. Ignore an ID you have already processed. Sanity or the website may send the same event twice.

`verifyWebhook` in `src/lib/webhooks/deliver.ts` is a working example.

Logs show the event type, ID and result. They never show the address, the secret or the customer.

## Let another system create enquiries

`POST /api/integrations/enquiries` with `Authorization: Bearer <key>`. Fields and answers are in `docs/api/openapi.yaml`.

It stays closed in production until **both** exist:

1. `MIRORI_INTEGRATION_API_KEY`, at least 32 random characters.
2. A shared rate limiter. Vercel runs many separate copies of the site, so counting in memory does not limit anything.

### Rate limiter

None is included, because each option means another account and possibly a cost. The website calls any HTTPS service that follows this small contract:

```
POST <MIRORI_RATE_LIMIT_URL>
Authorization: Bearer <MIRORI_RATE_LIMIT_TOKEN>
{ "key": "<64 characters>", "limit": 30, "windowSeconds": 900 }

→ { "allowed": true }
→ { "allowed": false, "retryAfterSeconds": 120 }
```

A small Cloudflare Worker with a Durable Object, or a small service in front of any database, can provide it. Check the current price and get approval first. If the limiter does not answer within 2 seconds, enquiries from the integration are refused.

The website's own form does not need it. It is protected by Turnstile, a hidden trap field and a minimum time.

### Change the key without downtime

1. Copy the current key to `MIRORI_INTEGRATION_API_KEY_PREVIOUS`.
2. Put a new key in `MIRORI_INTEGRATION_API_KEY` and redeploy.
3. Update the other system.
4. Remove the previous key and redeploy.
