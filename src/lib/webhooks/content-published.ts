import { stegaClean } from "next-sanity";

import { absoluteUrl } from "@/config/site";
import { proposedRoutes } from "@/config/routes";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";
import {
  createEventId,
  deliverWebhook,
  getDestination,
  WEBHOOK_VERSION,
  type WebhookEnvelope,
  type WebhookEventType,
  type WebhookResult,
} from "@/lib/webhooks/deliver";
import { getSanityClient } from "@/sanity/client";

/**
 * Tells the client's automation tool that something new is public, so it can prepare a
 * social post for a person to approve. The website never posts to a social account itself.
 */

type PublishedDocument = {
  _id: string;
  _type: string;
  title?: string | null;
  slug?: string | null;
  isPublic?: boolean | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
};

export type ContentPublishedData = {
  contentId: string;
  contentType: string;
  title: string;
  slug: string | null;
  url: string;
  image: { url: string; alt: string | null } | null;
};

const PUBLISHED_QUERY = /* groq */ `*[_id == $id && !(_id in path("drafts.**")) && !(_id in path("versions.**"))][0]{
  _id,
  _type,
  title,
  "slug": slug.current,
  "isPublic": select(
    _type == "galleryItem" => approvalStatus == "approved",
    _type == "blogPost" => defined(slug.current) && defined(publishedAt) && seo.noIndex != true,
    _type == "offer" => defined(slug.current) &&
      (!defined(startDate) || startDate <= string::split(string(now()), "T")[0]) &&
      (!defined(endDate) || endDate >= string::split(string(now()), "T")[0])
  ),
  "imageUrl": select(
    _type == "galleryItem" => coalesce(media.sanityImage.asset->url, posterImage.sanityImage.asset->url),
    _type == "blogPost" => coalesce(seo.socialImage.asset->url, featuredImage.sanityImage.asset->url),
    _type == "offer" => image.sanityImage.asset->url
  ),
  "imageAlt": select(
    _type == "galleryItem" => coalesce(altText, media.sanityImage.alt),
    _type == "blogPost" => featuredImage.sanityImage.alt,
    _type == "offer" => image.sanityImage.alt
  )
}`;

/** The event for each content type, and the page a social post should link to. */
const EVENTS: Record<string, { type: WebhookEventType; path: (slug: string | null) => string }> = {
  blogPost: { type: "blog.published", path: (slug) => `/blog/${slug}` },
  // Photos have no page of their own.
  galleryItem: { type: "gallery.published", path: () => proposedRoutes.gallery },
  offer: { type: "offer.published", path: (slug) => `/offers#${slug}` },
};

export function isShareableContentType(type: string): boolean {
  return Object.hasOwn(EVENTS, type);
}

function getContentDestination() {
  return getDestination(process.env.MIRORI_CONTENT_WEBHOOK_URL);
}

export function isContentWebhookConfigured(): boolean {
  return getContentDestination() !== null;
}

/**
 * True when Sanity reports a first publish, or an edit that made the item public (a photo
 * approved later). Ordinary edits and deletions give no event.
 */
export function isFirstPublication(operation: string | null, becamePublic: unknown): boolean {
  return operation === "create" || (operation === "update" && becamePublic === true);
}

export function buildContentPublishedEnvelope(
  document: PublishedDocument,
  occurredAt = new Date().toISOString(),
): WebhookEnvelope<ContentPublishedData> | null {
  const { _id, _type, isPublic, slug } = document;
  const title = document.title?.trim();
  if (!isPublic || !title) return null;
  const event = isShareableContentType(_type) ? EVENTS[_type] : undefined;
  if (!event) return null;
  return {
    id: createEventId(event.type, _id),
    type: event.type,
    version: WEBHOOK_VERSION,
    occurredAt,
    data: {
      contentId: _id,
      contentType: _type,
      title,
      slug: slug ?? null,
      url: absoluteUrl(event.path(slug ?? null)),
      image: document.imageUrl
        ? {
            url: `${document.imageUrl}?w=1200&auto=format`,
            alt: document.imageAlt?.trim() || null,
          }
        : null,
    },
  };
}

/** Reads the published document back from Sanity, so the event never repeats unchecked input. */
export async function dispatchContentPublished(documentId: string): Promise<WebhookResult> {
  const destination = getContentDestination();
  if (!destination) return deliverWebhook(null, {} as WebhookEnvelope);
  const skipped = (reason: string): WebhookResult => ({
    delivered: false,
    code: "not_configured",
    reason,
  });
  if (isMiroriPreviewMode()) return skipped("The site is still in client preview.");

  const client = getSanityClient();
  const document = client
    ? await client.fetch<PublishedDocument | null>(
        PUBLISHED_QUERY,
        { id: documentId },
        { cache: "no-store" },
      )
    : null;
  const envelope = document ? buildContentPublishedEnvelope(stegaClean(document)) : null;
  if (!envelope) return skipped("The document is not public.");
  return deliverWebhook(destination, envelope);
}
