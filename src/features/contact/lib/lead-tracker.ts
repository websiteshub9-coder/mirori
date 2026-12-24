import { trackEvent } from "@/lib/analytics/events";

type AcceptedEnquiry = {
  /** The server had already received this enquiry. */
  duplicate?: boolean;
  service?: string;
  hasEquipment: boolean;
};

/** Counts a form's submissions and leads the same way on every enquiry form. */
export function createLeadTracker(form: string) {
  let lostReply = false;
  return {
    /** A complete form is being sent. */
    submitted() {
      trackEvent("form_submit", { form });
    },
    /** No readable reply arrived, so the server may have accepted the enquiry anyway. */
    replyLost() {
      lostReply = true;
    },
    /** A repeat is not a second lead, unless the reply to the first attempt never arrived. */
    accepted({ duplicate, service, hasEquipment }: AcceptedEnquiry) {
      const alreadyCounted = duplicate && !lostReply;
      lostReply = false;
      if (alreadyCounted) return;
      trackEvent("generate_lead", { form, service, has_equipment: hasEquipment });
    },
  };
}
