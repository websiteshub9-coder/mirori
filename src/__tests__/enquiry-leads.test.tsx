import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/analytics/events", () => ({ trackEvent }));

import { ContactEnquiryForm } from "@/features/contact/components/contact-enquiry-form";
import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import type { ContactPageContent } from "@/types/content";

const fetchMock = vi.fn();
const set = (id: string, value: string) =>
  fireEvent.change(document.getElementById(id)!, { target: { value } });

const forms = [
  {
    form: "contact",
    show: () => render(<ContactEnquiryForm page={{} as ContactPageContent} />),
    fill: () => {
      set("contact-first-name", "Alex");
      set("contact-last-name", "Example");
      set("contact-email", "alex@example.com");
      set("contact-phone", "07700 900123");
      set("contact-date", "2099-02-14");
      set("contact-event-type", "wedding");
      set("contact-location", "Leeds");
      set("contact-service", "360-photo-booth-hire");
      set("contact-guests", "120");
      set("contact-message", "Test message");
      fireEvent.click(screen.getByRole("checkbox"));
    },
  },
  {
    form: "homepage",
    show: () => render(<EnquiryForm services={[]} variant="homepage" />),
    fill: () => {
      set("enquiry-name", "Alex Example");
      set("enquiry-email", "alex@example.com");
      set("enquiry-message", "Details about the event");
    },
  },
];

const reply = (status: number, body: unknown) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
const accepted = (duplicate = false) => reply(200, { ok: true, data: { reference: "MIR-1", duplicate } });
const send = () => fireEvent.submit(document.querySelector("form")!);
const count = (name: string) => trackEvent.mock.calls.filter(([event]) => event === name).length;
const answered = (times: number) =>
  waitFor(() => {
    expect(fetchMock).toHaveBeenCalledTimes(times);
    expect(screen.queryByRole("button", { name: /sending/i })).toBeNull();
    expect(screen.queryByText(/MIR-1/) ?? screen.queryAllByRole("alert")[0]).toBeTruthy();
  });

beforeEach(() => {
  trackEvent.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe.each(forms)("leads from the $form form", ({ form, show, fill }) => {
  it("counts one submission and one lead when the server accepts, even after a double click", async () => {
    fetchMock.mockResolvedValue(accepted());
    show();
    fill();
    send();
    send();
    expect(count("form_submit")).toBe(1);
    expect(count("generate_lead")).toBe(0);
    await screen.findByText(/MIR-1/);
    expect(count("form_submit")).toBe(1);
    expect(count("generate_lead")).toBe(1);
    expect(trackEvent).toHaveBeenCalledWith("generate_lead", expect.objectContaining({ form }));
    expect(JSON.stringify(trackEvent.mock.calls)).not.toMatch(/alex|07700|Leeds|message|Details/i);
  });

  it("counts nothing for an incomplete form", () => {
    show();
    send();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it.each([
    [403, "turnstile_failed"],
    [422, "validation_error"],
    [429, "cooldown"],
    [502, "email_failed"],
  ])("never counts a lead for a %i answer", async (status, code) => {
    fetchMock.mockResolvedValue(reply(status, { ok: false, error: { code, message: "Refused" } }));
    show();
    fill();
    send();
    await answered(1);
    expect(count("form_submit")).toBe(1);
    expect(count("generate_lead")).toBe(0);
  });

  it("does not count an enquiry that had already been received", async () => {
    fetchMock.mockResolvedValue(accepted(true));
    show();
    fill();
    send();
    await screen.findByText(/MIR-1/);
    expect(count("generate_lead")).toBe(0);
  });

  it.each([
    ["the connection drops", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["a gateway answers instead of the website", () => Promise.resolve(reply(504, "<html>"))],
  ])("still counts the lead once when %s and the retry is recognised", async (_, first) => {
    fetchMock.mockImplementationOnce(first).mockResolvedValueOnce(accepted(true));
    show();
    fill();
    send();
    await answered(1);
    expect(count("generate_lead")).toBe(0);
    send();
    await screen.findByText(/MIR-1/);
    expect(count("generate_lead")).toBe(1);
  });
});
