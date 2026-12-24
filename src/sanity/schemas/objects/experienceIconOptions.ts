/** Icons drawn by the frontend ExperienceIcon component; keep both lists in sync. */
export const EXPERIENCE_ICON_OPTIONS = [
  { title: "Sparkle", value: "sparkle" },
  { title: "Premium / quality (sparkle)", value: "premium" },
  { title: "Magic / AI", value: "magic" },
  { title: "Camera", value: "camera" },
  { title: "Video / film", value: "video" },
  { title: "Motion / play", value: "motion" },
  { title: "Spin", value: "spin" },
  { title: "Platform / step on", value: "platform" },
  { title: "Photo booth", value: "booth" },
  { title: "Image / photo", value: "image" },
  { title: "Share", value: "share" },
  { title: "Heart", value: "heart" },
  { title: "Wedding rings", value: "wedding" },
  { title: "Party", value: "party" },
  { title: "Gift / keepsake", value: "gift" },
  { title: "Team / guests", value: "team" },
  { title: "Hosted / settings", value: "hosted" },
  { title: "Calendar / occasions", value: "calendar" },
  { title: "Conversation", value: "chat" },
  { title: "Enquiry / mail", value: "mail" },
  { title: "Search / explore", value: "search" },
  { title: "Location", value: "location" },
  { title: "Map", value: "map" },
  { title: "Lighting", value: "lighting" },
  { title: "Accessories", value: "accessories" },
  { title: "Supplies", value: "supplies" },
] as const;

type IconValue = (typeof EXPERIENCE_ICON_OPTIONS)[number]["value"];

/** A shorter list for places that draw only some of the icons. */
export function iconOptions(...values: IconValue[]) {
  return EXPERIENCE_ICON_OPTIONS.filter((option) => values.includes(option.value));
}
