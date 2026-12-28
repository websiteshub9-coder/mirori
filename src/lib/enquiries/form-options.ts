/**
 * Default contact-form select options.
 * Sanity may override labels/order; values remain the validation allowlist core.
 */

export type EnquiryOption = {
  value: string;
  label: string;
};

export const DEFAULT_EVENT_TYPES: EnquiryOption[] = [
  { value: "wedding", label: "Wedding" },
  { value: "private-celebration", label: "Private Celebration" },
  { value: "birthday", label: "Birthday" },
  { value: "engagement", label: "Engagement" },
  { value: "corporate-event", label: "Corporate Event" },
  { value: "brand-activation", label: "Brand Activation" },
  { value: "other", label: "Other" },
];

export const DEFAULT_SERVICE_INTERESTS: EnquiryOption[] = [
  { value: "360-photo-booth-hire", label: "360 Video Booth" },
  { value: "ai-photo-booth-hire", label: "AI Photo Booth" },
  { value: "wedding-event-photography", label: "Wedding and Events Photography and Video" },
  { value: "event-equipment-supplies", label: "Events - Exhibitions - Occasions Hire Equipment" },
  { value: "magic-mirror-booth", label: "Magic Mirror Booth" },
  { value: "enclosed-booth", label: "Enclosed Booth" },
  { value: "vintage-studio-booth", label: "Vintage Studio Booth" },
  { value: "branded-corporate-booth", label: "Branded Corporate Booth" },
  { value: "multiple-experiences", label: "Multiple Experiences" },
  { value: "not-sure-yet", label: "Not Sure Yet" },
];

export const DEFAULT_HIRE_DURATIONS: EnquiryOption[] = [
  { value: "2-hours", label: "2 hours" },
  { value: "3-hours", label: "3 hours" },
  { value: "4-hours", label: "4 hours" },
  { value: "full-evening", label: "Full evening" },
  { value: "full-day", label: "Full day" },
  { value: "not-sure", label: "Not sure yet" },
];

export const DEFAULT_BUDGET_RANGES: EnquiryOption[] = [
  { value: "prefer-not-to-say", label: "Prefer not to say" },
  { value: "under-500", label: "Under £500" },
  { value: "500-1000", label: "£500 – £1,000" },
  { value: "1000-2000", label: "£1,000 – £2,000" },
  { value: "2000-3500", label: "£2,000 – £3,500" },
  { value: "3500-plus", label: "£3,500+" },
];

export const DEFAULT_DISCOVERY_SOURCES: EnquiryOption[] = [
  { value: "friends-or-family", label: "Friends or family" },
  { value: "google", label: "Google" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "wedding-venue", label: "Wedding venue" },
  { value: "event-planner", label: "Event planner" },
  { value: "previous-event", label: "Previous event" },
  { value: "other", label: "Other" },
];

export function optionValues(options: EnquiryOption[]): string[] {
  return options.map((option) => option.value);
}

/** "Garden party" becomes "garden-party", for choices without a code of their own. */
function codeFromLabel(label: string): string {
  return label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export function mergeOptions(
  defaults: EnquiryOption[],
  cms?: Array<{ value?: string | null; label?: string | null }> | null,
): EnquiryOption[] {
  if (!cms?.length) return defaults;
  const cleaned = cms
    .map((item) => {
      const label = item.label?.trim() || item.value?.trim() || "";
      return { value: item.value?.trim() || codeFromLabel(label), label };
    })
    .filter((item) => item.value && item.label);
  return cleaned.length > 0 ? cleaned : defaults;
}

export function isAllowedOption(
  value: string | null | undefined,
  allowed: string[],
): boolean {
  if (!value) return true;
  return allowed.includes(value);
}
