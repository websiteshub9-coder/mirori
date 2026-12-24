"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { z } from "zod";

import { TurnstileWidget } from "@/components/security/turnstile-widget";
import { describeControl, fieldErrorId, isPastDate } from "@/features/contact/lib/field-a11y";
import { focusFirstInvalidField, revealConfirmation } from "@/features/contact/lib/form-focus";
import type { ContactEquipmentRef } from "@/features/contact/load-contact";
import {
  CANONICAL_SERVICE_SLUGS,
  isCanonicalServiceSlug,
} from "@/features/services/lib/service-slugs";
import { createLeadTracker } from "@/features/contact/lib/lead-tracker";
import { apiRoutes, proposedRoutes } from "@/config/routes";
import type { ServiceCardContent } from "@/types/content";

const clientEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().optional(),
  serviceInterest: z.string().trim().optional(),
  eventDate: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || !isPastDate(value), "Please choose an event date that has not passed."),
  eventLocation: z.string().trim().optional(),
  guestCount: z.string().trim().optional(),
  message: z.string().trim().min(10, "Please share a few details about your event."),
});

/** Longer than the slowest server path, so a slow success is not shown as a failure. */
const SUBMIT_TIMEOUT_MS = 60_000;

type FieldErrors = Partial<
  Record<keyof z.infer<typeof clientEnquirySchema> | "turnstileToken" | "form", string>
>;

type Props = {
  services: ServiceCardContent[];
  initialServiceSlug?: string | null;
  equipmentItem?: ContactEquipmentRef | null;
  intro?: string | null;
  turnstileSiteKey?: string | null;
  /** Optional primary button label (e.g. homepage “Get a Quote →”). */
  submitLabel?: string | null;
  /** Visual treatment — homepage matches the premium contact card. */
  variant?: "default" | "homepage";
  /** Wording above the homepage form. Empty fields use the standard text. */
  formText?: { eyebrow?: string | null; title?: string | null; description?: string | null };
};

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; reference: string }
  | { status: "error"; message: string };

export function EnquiryForm({
  services,
  initialServiceSlug = null,
  equipmentItem = null,
  intro,
  turnstileSiteKey = null,
  submitLabel = null,
  variant = "default",
  formText,
}: Props) {
  const premium = variant === "homepage";
  const formName = premium ? "homepage" : "enquiry";
  const safeInitialService = useMemo(() => {
    if (initialServiceSlug && isCanonicalServiceSlug(initialServiceSlug)) {
      return initialServiceSlug;
    }
    return "";
  }, [initialServiceSlug]);

  const serviceOptions = useMemo(() => {
    const fromCms = services.filter((s) => isCanonicalServiceSlug(s.slug));
    if (fromCms.length > 0) return fromCms;
    return CANONICAL_SERVICE_SLUGS.map((slug) => ({
      _id: slug,
      title: slug.replace(/-/g, " "),
      slug,
    }));
  }, [services]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceInterest, setServiceInterest] = useState(safeInitialService);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  /** Set after mount: reading the clock while rendering would stop the page being prerendered. */
  const formStartedAt = useRef<number | null>(null);
  useEffect(() => {
    formStartedAt.current ??= Date.now();
  }, []);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileAttempt, setTurnstileAttempt] = useState(0);
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  /** Blocks a second submit before React has re-rendered the disabled button. */
  const submittingRef = useRef(false);
  const [leads] = useState(() => createLeadTracker(formName));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ status: "idle" });

  const onTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
    setTurnstileFailed(false);
    setErrors((prev) => {
      if (!prev.turnstileToken) return prev;
      const next = { ...prev };
      delete next.turnstileToken;
      return next;
    });
  }, []);

  const onTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
  }, []);

  const onTurnstileError = useCallback(() => {
    setTurnstileToken("");
    setTurnstileFailed(true);
    setErrors((prev) => ({
      ...prev,
      turnstileToken:
        "The spam check could not run. Check your connection or ad blocker, then press send to try again. You can also contact us by phone or WhatsApp.",
    }));
  }, []);

  /** Tokens are single use, so a failed attempt needs a fresh challenge before a retry. */
  function resetTurnstile() {
    setTurnstileToken("");
    setTurnstileFailed(false);
    setTurnstileAttempt((attempt) => attempt + 1);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const form = event.currentTarget;

    setSubmitState({ status: "idle" });

    const parsed = clientEnquirySchema.safeParse({
      name,
      email,
      phone,
      serviceInterest,
      eventDate,
      eventLocation,
      guestCount,
      message,
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fieldErrors[key as keyof FieldErrors]) {
          fieldErrors[key as keyof FieldErrors] = issue.message;
        }
      }
      setErrors(fieldErrors);
      focusFirstInvalidField(form, fieldErrors);
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      if (turnstileFailed) resetTurnstile();
      setErrors({ turnstileToken: "Please complete the spam protection check." });
      return;
    }

    setErrors({});
    setSubmitState({ status: "submitting" });
    submittingRef.current = true;
    leads.submitted();

    try {
      const response = await fetch(apiRoutes.enquiries, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          guestCount: parsed.data.guestCount || undefined,
          serviceInterest: parsed.data.serviceInterest || undefined,
          equipmentSlug: equipmentItem?.slug || undefined,
          turnstileToken: turnstileToken || undefined,
          website: honeypot,
          formStartedAt: formStartedAt.current ?? undefined,
          source: "website",
        }),
        signal: AbortSignal.timeout(SUBMIT_TIMEOUT_MS),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        data?: { reference?: string; duplicate?: boolean; message?: string };
        error?: {
          code?: string;
          message?: string;
          fields?: Record<string, string>;
        };
      } | null;

      if (!payload) leads.replyLost();
      if (!response.ok || !payload?.ok) {
        if (payload?.error?.fields) {
          setErrors(payload.error.fields as FieldErrors);
          focusFirstInvalidField(form, payload.error.fields);
        }
        resetTurnstile();
        setSubmitState({
          status: "error",
          message:
            payload?.error?.message ||
            "We could not send your enquiry. Please try again shortly.",
        });
        return;
      }

      const reference = payload.data?.reference || "MIR-UNKNOWN";
      leads.accepted({
        duplicate: payload.data?.duplicate,
        service: parsed.data.serviceInterest || undefined,
        hasEquipment: Boolean(equipmentItem?.slug),
      });
      setSubmitState({ status: "success", reference });
    } catch {
      leads.replyLost();
      resetTurnstile();
      setSubmitState({
        status: "error",
        message: "Network error. Please check your connection and try again.",
      });
    } finally {
      submittingRef.current = false;
    }
  }

  const inputClass = premium
    ? "mt-2 w-full rounded-[0.75rem] border border-subtle-border/90 bg-white px-4 py-3 font-sans text-sm text-navy-text shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-[border-color,box-shadow] duration-300 focus-visible:border-turquoise/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon disabled:opacity-60"
    : "mt-2 w-full rounded-lg border border-subtle-border bg-white px-4 py-2.5 text-sm text-navy-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

  const cardClass = premium
    ? "rounded-[1.35rem] border border-white/80 bg-white p-6 shadow-[0_18px_48px_rgba(16,38,75,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] sm:p-8 lg:p-9"
    : "rounded-[1.1rem] bg-white p-6 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5 sm:p-8";

  if (submitState.status === "success") {
    return (
      <div
        ref={revealConfirmation}
        tabIndex={-1}
        className={`${cardClass} outline-none`}
        role="status"
        aria-live="polite"
      >
        <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-turquoise-deep uppercase">
          Enquiry received
        </p>
        <h3 className="mt-3 font-heading text-2xl text-navy-text sm:text-3xl">Thank you</h3>
        <p className="mt-3 font-sans text-sm leading-relaxed text-secondary-text sm:text-base">
          Your enquiry has been sent. We will respond as soon as we can.
        </p>
        <p className="mt-3 font-sans text-sm text-navy-text">
          Reference:{" "}
          <span className="font-semibold tracking-wide">{submitState.reference}</span>
        </p>
      </div>
    );
  }

  const busy = submitState.status === "submitting";

  return (
    <div className={cardClass}>
      {premium ? (
        <>
          <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-turquoise-deep uppercase">
            {formText?.eyebrow?.trim() || "Quick enquiry"}
          </p>
          <h3 className="mt-2 font-heading text-2xl text-navy-text sm:text-[1.75rem]">
            {formText?.title?.trim() || "Tell us a little about your plans."}
          </h3>
          <p className="mt-2 font-sans text-sm leading-relaxed text-secondary-text">
            {formText?.description?.trim() ||
              "The more details you share, the better we can tailor your quote."}
          </p>
        </>
      ) : null}

      {intro ? (
        <p className={`text-sm leading-relaxed text-muted ${premium ? "mt-4" : ""}`}>{intro}</p>
      ) : null}

      {equipmentItem ? (
        <p className="mt-4 rounded-[0.85rem] bg-pale-blue/80 px-4 py-3 text-sm text-navy-text">
          Enquiring about equipment:{" "}
          <span className="font-medium">{equipmentItem.title}</span>
        </p>
      ) : null}

      <form
        className={`relative space-y-5 ${premium || intro || equipmentItem ? "mt-7" : "mt-6"}`}
        onSubmit={handleSubmit}
        noValidate
        data-analytics-form={formName}
      >
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="enquiry-website">Website</label>
          <input
            id="enquiry-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <FormField label="Name" htmlFor="enquiry-name" error={errors.name} required>
          <input
            id="enquiry-name"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            disabled={busy}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Email" htmlFor="enquiry-email" error={errors.email} required>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </FormField>
          <FormField label="Phone" htmlFor="enquiry-phone" error={errors.phone}>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </FormField>
        </div>

        <FormField
          label="Service interest"
          htmlFor="enquiry-service"
          error={errors.serviceInterest}
        >
          <select
            id="enquiry-service"
            name="serviceInterest"
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className={inputClass}
            disabled={busy}
          >
            <option value="">Select a service (optional)</option>
            {serviceOptions.map((service) => (
              <option key={service.slug} value={service.slug}>
                {service.title}
              </option>
            ))}
          </select>
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Event date" htmlFor="enquiry-date" error={errors.eventDate}>
            <input
              id="enquiry-date"
              name="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </FormField>
          <FormField label="Guest count" htmlFor="enquiry-guests" error={errors.guestCount}>
            <input
              id="enquiry-guests"
              name="guestCount"
              inputMode="numeric"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </FormField>
        </div>

        <FormField label="Event location" htmlFor="enquiry-location" error={errors.eventLocation}>
          <input
            id="enquiry-location"
            name="eventLocation"
            value={eventLocation}
            onChange={(e) => setEventLocation(e.target.value)}
            placeholder="Town, city or venue area"
            className={inputClass}
            disabled={busy}
          />
        </FormField>

        <FormField label="Message" htmlFor="enquiry-message" error={errors.message} required>
          <textarea
            id="enquiry-message"
            name="message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={inputClass}
            disabled={busy}
          />
        </FormField>

        {turnstileSiteKey ? (
          <div>
            <TurnstileWidget
              key={turnstileAttempt}
              siteKey={turnstileSiteKey}
              onToken={onTurnstileToken}
              onExpire={onTurnstileExpire}
              onError={onTurnstileError}
            />
            {errors.turnstileToken ? (
              <span className="mt-1 block text-xs text-red-700" role="alert">
                {errors.turnstileToken}
              </span>
            ) : null}
          </div>
        ) : null}

        {submitState.status === "error" ? (
          <div
            className="rounded-[0.85rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
            aria-live="assertive"
          >
            {submitState.message}
          </div>
        ) : null}

        <div className={premium ? "pt-1" : "flex justify-end pt-1"}>
          <button
            type="submit"
            disabled={busy}
            className={
              premium
                ? "inline-flex h-12 w-full items-center justify-center rounded-full bg-cta-gradient px-8 font-sans text-sm font-semibold tracking-[0.08em] text-navy-950 uppercase shadow-[0_12px_28px_rgba(70,101,240,0.25)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                : "inline-flex h-12 min-w-[12rem] items-center justify-center rounded-full bg-cta-gradient px-8 font-sans text-sm font-semibold tracking-wide text-navy-950 shadow-[0_12px_28px_rgba(70,101,240,0.25)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {busy ? "Sending…" : submitLabel?.trim() || "Submit enquiry"}
          </button>
          {premium ? (
            <p className="mt-3 font-sans text-sm text-secondary-text">
              We&apos;ll be in touch to discuss your event.
            </p>
          ) : null}
        </div>
        <p className="font-sans text-xs leading-relaxed text-secondary-text">
          We use these details to answer your enquiry. See our{" "}
          <Link
            href={proposedRoutes.privacy}
            className="font-medium text-neon-deep underline underline-offset-2 hover:text-navy-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  error,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="block font-sans text-sm font-medium text-navy-text" htmlFor={htmlFor}>
        {label}
        {required ? <span className="text-neon"> *</span> : null}
      </label>
      {describeControl(children, { fieldId: htmlFor, error, required })}
      {error ? (
        <span id={fieldErrorId(htmlFor)} className="mt-1 block text-xs text-red-700" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
