import { absoluteUrl } from "@/config/site";
import { proposedRoutes } from "@/config/routes";
import {
  publicBusiness,
  publicEquipment,
  publicFaqs,
  publicLocations,
  publicServices,
} from "@/lib/api/public-v1-content";

const MAX_FAQS = 12;

/** One line of plain text, so CMS text cannot start a new heading or list. */
function line(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function entry(item: { title: string; url: string; summary: string | null }, price?: string | null) {
  const details = [line(item.summary), price ? `Price: ${line(price)}.` : ""].filter(Boolean);
  return `- [${line(item.title)}](${item.url})${details.length ? `: ${details.join(" ")}` : ""}`;
}

function section(title: string, lines: string[]): string[] {
  return lines.length ? ["", `## ${title}`, "", ...lines] : [];
}

/** llms.txt from published Sanity content. Missing details are left out, never guessed. */
export async function buildLlmsTxt(): Promise<string> {
  const [business, services, equipment, locations, faqs] = await Promise.all([
    publicBusiness(),
    publicServices(),
    publicEquipment(),
    publicLocations(),
    publicFaqs(),
  ]);

  const contact = [
    `- Enquiries: ${business.enquiryUrl}`,
    business.telephone && `- Telephone: ${line(business.telephone)}`,
    business.whatsapp && `- WhatsApp: ${business.whatsapp.split("?")[0]}`,
    business.email && `- Email: ${line(business.email)}`,
    ...business.socialLinks.map((link) => `- ${line(link.platform) || "Social"}: ${link.url}`),
  ].filter((value): value is string => Boolean(value));

  const pages: Array<[string, string]> = [
    ["Home", proposedRoutes.home],
    ["About", proposedRoutes.about],
    ["Equipment catalogue", proposedRoutes.equipment],
    ["Gallery", proposedRoutes.gallery],
    ["Reviews", proposedRoutes.reviews],
    ["Frequently asked questions", proposedRoutes.faq],
    ["Blog", proposedRoutes.blog],
    ["Contact", proposedRoutes.contact],
    ["Privacy Policy", proposedRoutes.privacy],
    ["Cookie Policy", proposedRoutes.cookies],
  ];

  return [
    `# ${line(business.name)}`,
    ...(business.description ? ["", `> ${line(business.description)}`] : []),
    ...section("Services", services.map((item) => entry(item, item.pricing.label))),
    ...section(
      "Equipment and supplies",
      equipment.map((item) =>
        entry(item, item.pricing.amount !== null && item.unit ? `${item.pricing.label} ${item.unit}` : item.pricing.label),
      ),
    ),
    ...section("Areas covered", [
      ...locations.map((item) => entry(item)),
      ...(locations.length ? ["", "These are areas Mirori covers, not offices."] : []),
    ]),
    ...section("Contact", contact),
    ...section(
      "Questions and answers",
      faqs
        .filter((faq) => faq.answer)
        .slice(0, MAX_FAQS)
        .map((faq) => `- **${line(faq.question)}** ${line(faq.answer)}`),
    ),
    ...section("Main pages", pages.map(([title, path]) => `- [${title}](${absoluteUrl(path)})`)),
    ...section("Data for software", [
      `- [Public content API](${absoluteUrl("/api/public/v1/services")}): services, equipment, locations, faqs and business`,
      `- [OpenAPI description](${absoluteUrl("/api/openapi")})`,
    ]),
    "",
  ].join("\n");
}
