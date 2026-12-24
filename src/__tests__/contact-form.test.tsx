import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContactEnquiryForm } from "@/features/contact/components/contact-enquiry-form";
import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import type { ContactPageContent } from "@/types/content";

const fetchMock = vi.fn();
const page = {} as ContactPageContent;

function set(id: string, value: string) {
  fireEvent.change(document.getElementById(id)!, { target: { value } });
}

function fillContactForm() {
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
}

const submitForm = () => fireEvent.submit(document.querySelector("form")!);
const submitButton = () => screen.getByRole<HTMLButtonElement>("button");

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("contact enquiry form", () => {
  it("reports every required field and focuses the first one", async () => {
    render(<ContactEnquiryForm page={page} />);
    submitForm();
    expect(screen.getAllByRole("alert")).toHaveLength(9);
    await waitFor(() => expect(document.activeElement?.id).toBe("contact-first-name"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", () => {
    render(<ContactEnquiryForm page={page} />);
    fillContactForm();
    set("contact-email", "alex@");
    submitForm();
    expect(screen.getByRole("alert")).toHaveTextContent("valid email");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends every field, shows the loading state and submits once", async () => {
    let finish!: (response: Response) => void;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (finish = resolve)));
    render(
      <ContactEnquiryForm page={page} equipmentItem={{ title: "LED Wall", slug: "led-wall" }} />,
    );
    fillContactForm();
    submitForm();
    submitForm();
    await waitFor(() => expect(submitButton()).toHaveTextContent("Sending"));
    expect(submitButton()).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Enquiry received")).toBeNull();

    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toMatchObject({
      firstName: "Alex",
      lastName: "Example",
      email: "alex@example.com",
      phone: "07700 900123",
      eventDate: "2099-02-14",
      eventType: "wedding",
      eventLocation: "Leeds",
      serviceInterest: "360-photo-booth-hire",
      guestCount: "120",
      message: "Test message",
      equipmentSlug: "led-wall",
      formVariant: "contact",
    });

    finish(reply(200, { ok: true, data: { reference: "MIR-1", acknowledgementSent: true } }));
    expect(await screen.findByText("MIR-1")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("status"));
  });

  it("ignores two submits fired before React re-renders", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    render(<ContactEnquiryForm page={page} />);
    fillContactForm();
    const form = document.querySelector("form")!;
    const event = () => new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(event());
    form.dispatchEvent(event());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps the answers and allows a retry after a server failure", async () => {
    fetchMock.mockResolvedValue(
      reply(502, { ok: false, error: { code: "email_failed", message: "Unable to deliver" } }),
    );
    render(<ContactEnquiryForm page={page} />);
    fillContactForm();
    submitForm();
    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to deliver");
    expect(screen.queryByText("Enquiry received")).toBeNull();
    expect((document.getElementById("contact-email") as HTMLInputElement).value).toBe(
      "alex@example.com",
    );
    expect(submitButton()).toBeEnabled();
    submitForm();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("shows field errors returned by the server", async () => {
    fetchMock.mockResolvedValue(
      reply(422, {
        ok: false,
        error: { message: "Please correct", fields: { guestCount: "Enter a reasonable guest count." } },
      }),
    );
    render(<ContactEnquiryForm page={page} />);
    fillContactForm();
    submitForm();
    expect(await screen.findByText("Enter a reasonable guest count.")).toBeInTheDocument();
    await waitFor(() => expect(document.activeElement?.id).toBe("contact-guests"));
  });

  it("shows a network failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<ContactEnquiryForm page={page} />);
    fillContactForm();
    submitForm();
    expect(await screen.findByRole("alert")).toHaveTextContent("Network error");
    expect(submitButton()).toBeEnabled();
  });

  it("prefills the service from the query parameter", () => {
    render(<ContactEnquiryForm page={page} initialServiceSlug="ai-photo-booth-hire" />);
    expect((document.getElementById("contact-service") as HTMLSelectElement).value).toBe(
      "ai-photo-booth-hire",
    );
  });
});

describe("Turnstile on the contact form", () => {
  type Options = { callback: (token: string) => void; "error-callback": () => void };
  const widget = { render: vi.fn(), reset: vi.fn(), remove: vi.fn() };
  const latest = () => widget.render.mock.calls.at(-1)![1] as Options;

  beforeEach(() => {
    widget.render.mockReset().mockReturnValue("widget");
  });

  afterEach(() => {
    delete window.turnstile;
    document.querySelectorAll("script").forEach((script) => script.remove());
  });

  it("needs a token, sends it, and loads a fresh check after a rejection", async () => {
    window.turnstile = widget;
    fetchMock.mockResolvedValue(
      reply(403, { ok: false, error: { code: "invalid_token", message: "The spam check expired" } }),
    );
    render(<ContactEnquiryForm page={page} turnstileSiteKey="site-key" />);
    fillContactForm();
    submitForm();
    expect(screen.getByRole("alert")).toHaveTextContent("complete the spam protection check");
    expect(fetchMock).not.toHaveBeenCalled();

    act(() => latest().callback("token-1"));
    submitForm();
    expect(await screen.findByText("The spam check expired")).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).turnstileToken).toBe("token-1");
    expect(widget.render).toHaveBeenCalledTimes(2);

    act(() => latest().callback("token-2"));
    submitForm();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(JSON.parse(fetchMock.mock.calls[1]![1].body).turnstileToken).toBe("token-2");
  });

  it("explains a blocked script and loads it again on the next try", async () => {
    render(<ContactEnquiryForm page={page} turnstileSiteKey="site-key" />);
    fillContactForm();
    const scripts = () => document.querySelectorAll("script[data-mirori-turnstile]");
    fireEvent.error(scripts()[0]!);
    expect(screen.getByRole("alert")).toHaveTextContent("could not run");
    expect(scripts()).toHaveLength(0);
    submitForm();
    await waitFor(() => expect(scripts()).toHaveLength(1));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("homepage enquiry form", () => {
  it("validates, submits once and shows the reference", async () => {
    fetchMock.mockResolvedValue(reply(200, { ok: true, data: { reference: "MIR-2" } }));
    render(<EnquiryForm services={[]} />);
    submitForm();
    expect(screen.getAllByRole("alert")).toHaveLength(3);
    set("enquiry-name", "Alex Example");
    set("enquiry-email", "alex@example.com");
    set("enquiry-message", "Details about the event");
    submitForm();
    submitForm();
    expect(await screen.findByText("MIR-2")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
