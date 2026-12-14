import { proposedRoutes } from "@/config/routes";

/** Enquiry URL with safe item slug context for the contact form. */
export function enquiryHrefForEquipment(slug: string): string {
  const safe = slug.trim();
  const params = new URLSearchParams({ item: safe });
  return `${proposedRoutes.contact}?${params.toString()}`;
}
