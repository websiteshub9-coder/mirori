"use client";

import { useEffect, useRef } from "react";
import { definePlugin, useClient } from "sanity";

/**
 * After Studio mutations settle, ask Next.js to revalidate matching tags.
 * Development no longer needs a public webhook tunnel for publish → refresh.
 */
function PublishRevalidateListener() {
  const client = useClient({ apiVersion: "2025-01-01" });
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const subscription = client
      .listen("*", {}, { events: ["mutation"], includeResult: false })
      .subscribe((event) => {
        if (event.type !== "mutation") return;

        if (pending.current) clearTimeout(pending.current);
        pending.current = setTimeout(() => {
          const type = inferTypeFromDocumentId(event.documentId);
          void fetch("/api/studio/revalidate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ _type: type ?? "homepage" }),
          }).catch(() => {
            // Keep Studio usable if revalidation fails.
          });
        }, 800);
      });

    return () => {
      subscription.unsubscribe();
      if (pending.current) clearTimeout(pending.current);
    };
  }, [client]);

  return null;
}

function inferTypeFromDocumentId(documentId?: string): string | undefined {
  const id = documentId?.replace(/^drafts\./, "") ?? "";
  if (!id) return undefined;
  if (id === "homepage") return "homepage";
  if (id === "navigation") return "navigation";
  if (id === "footer") return "footer";
  if (id === "siteSettings") return "siteSettings";
  if (id === "aboutPage") return "aboutPage";
  if (id === "contactPage") return "contactPage";
  if (id === "galleryPage") return "galleryPage";
  if (id === "reviewsPage") return "reviewsPage";
  if (id === "faqPage") return "faqPage";
  if (id === "blogIndexPage") return "blogIndexPage";
  if (id === "equipmentCataloguePage") return "equipmentCataloguePage";
  if (id.startsWith("service-")) return "service";
  if (id.startsWith("gallery-item-")) return "galleryItem";
  if (id.startsWith("gallery-category-")) return "galleryCategory";
  if (id.startsWith("equipment-item-")) return "equipmentItem";
  if (id.startsWith("equipment-category-")) return "equipmentCategory";
  if (id.startsWith("blog-post-") || id.startsWith("drafts.blog-post-")) return "blogPost";
  if (id.startsWith("location-")) return "locationPage";
  if (id.startsWith("legal-")) return "legalPage";
  if (id.startsWith("testimonial") || id.startsWith("drafts.testimonial")) {
    return "testimonial";
  }
  if (id.startsWith("faq-")) return "faq";
  return undefined;
}

export const publishRevalidatePlugin = definePlugin({
  name: "mirori-publish-revalidate",
  studio: {
    components: {
      layout: (props) => (
        <>
          <PublishRevalidateListener />
          {props.renderDefault(props)}
        </>
      ),
    },
  },
});
