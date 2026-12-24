"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type AriaAttributes, type ReactNode } from "react";
import { z } from "zod";

import { TurnstileWidget } from "@/components/security/turnstile-widget";
import { describeControl, fieldErrorId, isPastDate } from "@/features/contact/lib/field-a11y";
import { focusFirstInvalidField, revealConfirmation } from "@/features/contact/lib/form-focus";
import type { ContactEquipmentRef } from "@/features/contact/load-contact";
import { proposedRoutes, apiRoutes } from "@/config/routes";
import { resolvePrivacyHref } from "@/features/legal/legal-paths";
import { createLeadTracker } from "@/features/contact/lib/lead-tracker";
import {
  DEFAULT_BUDGET_RANGES,
  DEFAULT_DISCOVERY_SOURCES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_HIRE_DURATIONS,
  DEFAULT_SERVICE_INTERESTS,
  mergeOptions,
  type EnquiryOption,
} from "@/lib/enquiries/form-options";
import { cn } from "@/lib/utils/cn";
import type { ContactPageContent } from "@/types/content";

type Props = {
  page: ContactPageContent;
  equipmentItem?: ContactEquipmentRef | null;
  turnstileSiteKey?: string | null;
  initialServiceSlug?: string | null;
};

/** Longer than the slowest server path, so a slow success is not shown as a failure. */
const SUBMIT_TIMEOUT_MS = 60_000;

type FieldErrors = Record<string, string | undefined>;

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; reference: string; note?: string }
  | { status: "error"; message: string };

const clientSchema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name.").max(60),
  lastName: z.string().trim().min(1, "Please enter your last name.").max(60),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid telephone number.")
    .refine((value) => {
      const digits = value.replace(/[^\d+]/g, "");
      return digits.length >= 7 && digits.length <= 20;
    }, "Enter a valid telephone number."),
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid event date.")
    .refine((value) => !isPastDate(value), "Please choose an event date that has not passed."),
  eventType: z.string().trim().min(1, "Please select an event type."),
  eventLocation: z.string().trim().min(2, "Please enter an event location.").max(200),
  serviceInterest: z.string().trim().min(1, "Please select a service."),
  venueName: z.string().trim().max(160).optional(),
  guestCount: z.string().trim().optional(),
  hireDuration: z.string().trim().optional(),
  budgetRange: z.string().trim().optional(),
  message: z.string().trim().max(5000).optional(),
  discoverySource: z.string().trim().optional(),
  privacyConsent: z.boolean().refine((value) => value === true, {
    message: "Please agree to the privacy policy to continue.",
  }),
});

const inputClass =
  "mt-2 w-full rounded-[0.75rem] border border-subtle-border/90 bg-white px-4 py-3 font-sans text-sm text-navy-text shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-[border-color,box-shadow] duration-300 focus-visible:border-turquoise/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon disabled:opacity-60";

export function ContactEnquiryForm({
  page,
  equipmentItem = null,
  turnstileSiteKey = null,
  initialServiceSlug = null,
}: Props) {
  const eventTypes = useMemo(
    () => mergeOptions(DEFAULT_EVENT_TYPES, page.eventTypeOptions),
    [page.eventTypeOptions],
  );
  const services = useMemo(
    () => mergeOptions(DEFAULT_SERVICE_INTERESTS, page.serviceInterestOptions),
    [page.serviceInterestOptions],
  );
  const hireDurations = useMemo(
    () => mergeOptions(DEFAULT_HIRE_DURATIONS, page.hireDurationOptions),
    [page.hireDurationOptions],
  );
  const budgetRanges = useMemo(
    () => mergeOptions(DEFAULT_BUDGET_RANGES, page.budgetRangeOptions),
    [page.budgetRangeOptions],
  );
  const discoverySources = useMemo(
    () => mergeOptions(DEFAULT_DISCOVERY_SOURCES, page.discoverySourceOptions),
    [page.discoverySourceOptions],
  );

  const initialService = useMemo(() => {
    if (!initialServiceSlug) return "";
    return services.some((item) => item.value === initialServiceSlug)
      ? initialServiceSlug
      : "";
  }, [initialServiceSlug, services]);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [venueName, setVenueName] = useState("");
  const [serviceInterest, setServiceInterest] = useState(initialService);
  const [guestCount, setGuestCount] = useState("");
  const [hireDuration, setHireDuration] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [message, setMessage] = useState("");
  const [discoverySource, setDiscoverySource] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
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
  const [leads] = useState(() => createLeadTracker("contact"));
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

    const parsed = clientSchema.safeParse({
      firstName,
      lastName,
      email,
      phone,
      eventDate,
      eventType,
      eventLocation,
      venueName: venueName || undefined,
      serviceInterest,
      guestCount: guestCount || undefined,
      hireDuration: hireDuration || undefined,
      budgetRange: budgetRange || undefined,
      message: message || undefined,
      discoverySource: discoverySource || undefined,
      privacyConsent,
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      focusFirstInvalidField(form, fieldErrors);
      setSubmitState({ status: "idle" });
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

    const consentAt = new Date().toISOString();

    try {
      const response = await fetch(apiRoutes.enquiries, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          formVariant: "contact",
          privacyConsent: true,
          privacyConsentAt: consentAt,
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
        data?: { reference?: string; duplicate?: boolean; acknowledgementSent?: boolean; message?: string };
        error?: { message?: string; fields?: Record<string, string> };
      } | null;

      if (!payload) leads.replyLost();
      if (!response.ok || !payload?.ok) {
        if (payload?.error?.fields) {
          setErrors(payload.error.fields);
          focusFirstInvalidField(form, payload.error.fields);
        }
        resetTurnstile();
        setSubmitState({
          status: "error",
          message:
            payload?.error?.message ||
            page.errorMessage?.trim() ||
            "We could not send your enquiry. Please try again shortly.",
        });
        return;
      }

      leads.accepted({
        duplicate: payload.data?.duplicate,
        service: parsed.data.serviceInterest || undefined,
        hasEquipment: Boolean(equipmentItem?.slug),
      });
      setSubmitState({
        status: "success",
        reference: payload.data?.reference || "MIR-UNKNOWN",
        note: payload.data?.duplicate
          ? payload.data.message
          : payload.data?.acknowledgementSent === false
            ? payload.data.message
            : undefined,
      });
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

  const busy = submitState.status === "submitting";
  const privacyUrl = resolvePrivacyHref(page.privacyPolicyUrl);
  const consentLabel =
    page.privacyConsentLabel?.trim() ||
    "I agree to Mirori contacting me about my enquiry, in line with the Privacy Policy.";

  if (submitState.status === "success") {
    return (
      <div
        ref={revealConfirmation}
        tabIndex={-1}
        className="rounded-[1.35rem] border border-white/80 bg-white p-7 shadow-[0_18px_48px_rgba(16,38,75,0.08)] outline-none sm:p-9"
        role="status"
        aria-live="polite"
      >
        <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-turquoise-deep uppercase">
          Enquiry received
        </p>
        <h3 className="mt-3 font-heading text-3xl leading-tight text-navy-text">
          {page.successHeading?.trim() || "THANK YOU FOR YOUR ENQUIRY"}
        </h3>
        <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text">
          {page.successMessage?.trim() ||
            "Your details have been received. The Mirori team will be in touch to discuss your event."}
        </p>
        {submitState.note ? (
          <p className="mt-3 font-sans text-sm leading-relaxed text-secondary-text">{submitState.note}</p>
        ) : null}
        <p className="mt-4 font-sans text-sm text-navy-text">
          Reference:{" "}
          <span className="font-semibold tracking-wide">{submitState.reference}</span>
        </p>
        <Link
          href={proposedRoutes.home}
          className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-cta-gradient px-7 font-sans text-sm font-semibold tracking-wide text-navy-950 shadow-[0_12px_28px_rgba(70,101,240,0.22)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
        >
          Back to homepage
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-[1.35rem] border border-white/80 bg-white p-6 shadow-[0_18px_48px_rgba(16,38,75,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] sm:p-8 lg:p-9">
      <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-turquoise-deep uppercase">
        {page.formHeading?.trim() || "EVENT ENQUIRY"}
      </p>
      <h2 className="mt-2 font-heading text-2xl text-navy-text sm:text-[1.75rem]">
        {page.enquiryFormIntro?.trim() || "Tell us a little about your plans."}
      </h2>
      {page.formSupportingText?.trim() ? (
        <p className="mt-2 font-sans text-sm leading-relaxed text-secondary-text">
          {page.formSupportingText.trim()}
        </p>
      ) : null}

      {equipmentItem ? (
        <p className="mt-5 rounded-[0.85rem] bg-pale-blue/80 px-4 py-3 font-sans text-sm text-navy-text">
          Enquiring about equipment:{" "}
          <span className="font-semibold">{equipmentItem.title}</span>
        </p>
      ) : null}

      <form className="relative mt-7 space-y-5" onSubmit={handleSubmit} noValidate data-analytics-form="contact">
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" htmlFor="contact-first-name" error={errors.firstName} required>
            <input
              id="contact-first-name"
              name="firstName"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </Field>
          <Field label="Last name" htmlFor="contact-last-name" error={errors.lastName} required>
            <input
              id="contact-last-name"
              name="lastName"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" htmlFor="contact-email" error={errors.email} required>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </Field>
          <Field label="Phone" htmlFor="contact-phone" error={errors.phone} required>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
              disabled={busy}
              placeholder="+44 …"
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Event date" htmlFor="contact-date" error={errors.eventDate} required>
            <input
              id="contact-date"
              name="eventDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={inputClass}
              disabled={busy}
            />
          </Field>
          <Field label="Event type" htmlFor="contact-event-type" error={errors.eventType} required>
            <Select
              id="contact-event-type"
              name="eventType"
              value={eventType}
              onChange={setEventType}
              options={eventTypes}
              disabled={busy}
              placeholder="Select"
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Event location"
            htmlFor="contact-location"
            error={errors.eventLocation}
            required
          >
            <input
              id="contact-location"
              name="eventLocation"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Town, city or venue area"
              className={inputClass}
              disabled={busy}
            />
          </Field>
          <Field label="Venue name" htmlFor="contact-venue" error={errors.venueName}>
            <input
              id="contact-venue"
              name="venueName"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="Enter your venue name if confirmed"
              className={inputClass}
              disabled={busy}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Service interested in"
            htmlFor="contact-service"
            error={errors.serviceInterest}
            required
          >
            <Select
              id="contact-service"
              name="serviceInterest"
              value={serviceInterest}
              onChange={setServiceInterest}
              options={services}
              disabled={busy}
              placeholder="Select"
            />
          </Field>
          <Field label="Guest count" htmlFor="contact-guests" error={errors.guestCount}>
            <input
              id="contact-guests"
              name="guestCount"
              inputMode="numeric"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value.replace(/[^\d]/g, ""))}
              className={inputClass}
              disabled={busy}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Hire duration" htmlFor="contact-duration" error={errors.hireDuration}>
            <Select
              id="contact-duration"
              name="hireDuration"
              value={hireDuration}
              onChange={setHireDuration}
              options={hireDurations}
              disabled={busy}
              placeholder="Select"
            />
          </Field>
          <Field label="Budget range" htmlFor="contact-budget" error={errors.budgetRange}>
            <Select
              id="contact-budget"
              name="budgetRange"
              value={budgetRange}
              onChange={setBudgetRange}
              options={budgetRanges}
              disabled={busy}
              placeholder="Select"
            />
          </Field>
        </div>

        <Field label="Message" htmlFor="contact-message" error={errors.message}>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            maxLength={5000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us more about your event, ideas or anything else we should know."
            className={cn(inputClass, "min-h-[8rem] resize-y")}
            disabled={busy}
          />
          <p className="mt-1.5 text-right font-sans text-[0.7rem] text-secondary-text">
            {message.length}/5000
          </p>
        </Field>

        <Field
          label="How did you find Mirori?"
          htmlFor="contact-discovery"
          error={errors.discoverySource}
        >
          <Select
            id="contact-discovery"
            name="discoverySource"
            value={discoverySource}
            onChange={setDiscoverySource}
            options={discoverySources}
            disabled={busy}
            placeholder="Select"
          />
        </Field>

        <div>
          <label className="flex items-start gap-3 font-sans text-sm leading-relaxed text-navy-text">
            <input
              type="checkbox"
              name="privacyConsent"
              aria-required
              aria-invalid={errors.privacyConsent ? true : undefined}
              aria-describedby={errors.privacyConsent ? fieldErrorId("contact-consent") : undefined}
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              disabled={busy}
              className="mt-1 h-4 w-4 rounded border-subtle-border text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
            />
            <ConsentLabelText label={consentLabel} privacyUrl={privacyUrl} />
          </label>
          {errors.privacyConsent ? (
            <span id={fieldErrorId("contact-consent")} className="mt-1 block text-xs text-red-700" role="alert">
              {errors.privacyConsent}
            </span>
          ) : null}
        </div>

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

        <div className="pt-1">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-cta-gradient px-8 font-sans text-sm font-semibold tracking-[0.08em] text-navy-950 uppercase shadow-[0_12px_28px_rgba(70,101,240,0.25)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {busy ? "Sending…" : page.submitLabel?.trim() || "SEND MY ENQUIRY"}
          </button>
          {page.submitHint?.trim() ? (
            <p className="mt-3 font-sans text-sm text-secondary-text">
              {page.submitHint.trim()}
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function Field({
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

function ConsentLabelText({
  label,
  privacyUrl,
}: {
  label: string;
  privacyUrl: string;
}) {
  const parts = label.split(/(Privacy Policy)/i);
  return (
    <span>
      {parts.map((part, index) =>
        /^Privacy Policy$/i.test(part) ? (
          <a
            key={`privacy-${index}`}
            href={privacyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-neon underline-offset-2 hover:underline"
          >
            Privacy Policy
          </a>
        ) : (
          <span key={`text-${index}`}>{part}</span>
        ),
      )}
    </span>
  );
}

function Select({
  id,
  name,
  value,
  onChange,
  options,
  disabled,
  placeholder,
  ...aria
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: EnquiryOption[];
  disabled?: boolean;
  placeholder: string;
} & AriaAttributes) {
  return (
    <select
      {...aria}
      id={id}
      name={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
      disabled={disabled}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
