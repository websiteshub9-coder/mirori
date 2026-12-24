import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path }));

import { acceptAllConsent, rejectNonEssentialConsent } from "@/lib/analytics/consent";
import { __resetAnalyticsForTests } from "@/lib/analytics/events";
import { Ga4ConsentLoader } from "@/lib/analytics/ga4";

const ID = "G-TEST1234";
const events = () =>
  (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as IArguments))
    .filter(([command]) => command === "event")
    .map(([, name, params]) => [name, params] as [string, Record<string, unknown>]);
const names = () => events().map(([name]) => name);
const scripts = () => document.querySelectorAll("script[src*='googletagmanager']").length;
const settle = () => act(() => void vi.advanceTimersByTime(200));

function Page({ id = ID }: { id?: string | null }) {
  return (
    <>
      <Ga4ConsentLoader measurementId={id} />
      <header>
        <a href="/gallery">Gallery</a>
      </header>
      <main>
        <a href="/contact?service=ai-photo-booth-hire">Enquire</a>
        <a href="tel:+447700900123">Call</a>
        <a href="mailto:hello@example.com">Email</a>
        <a href="https://wa.me/447700900123">WhatsApp</a>
        <a href="https://www.instagram.com/x">Instagram</a>
        <form data-analytics-form="contact">
          <input aria-label="Name" />
        </form>
      </main>
      <footer>
        <a href="/faq">FAQs</a>
      </footer>
    </>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  nav.path = "/";
  window.localStorage.clear();
  window.gtag = undefined;
  window.dataLayer = undefined;
  document.querySelectorAll("script").forEach((script) => script.remove());
  __resetAnalyticsForTests();
  // jsdom cannot navigate.
  document.addEventListener("click", (event) => event.preventDefault());
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("GA4 on the website", () => {
  it("loads nothing without a Measurement ID, even with consent", () => {
    acceptAllConsent();
    render(<Page id={null} />);
    settle();
    expect(scripts()).toBe(0);
    expect(window.dataLayer).toBeUndefined();
  });

  it("loads nothing before a choice or after a rejection", () => {
    const { getByText } = render(<Page />);
    settle();
    fireEvent.click(getByText("Call"));
    expect(scripts()).toBe(0);
    act(() => void rejectNonEssentialConsent());
    settle();
    fireEvent.click(getByText("Call"));
    expect(scripts()).toBe(0);
    expect(window.dataLayer).toBeUndefined();
  });

  it("counts each page once, including client-side navigation", () => {
    acceptAllConsent();
    const { rerender } = render(<Page />);
    settle();
    rerender(<Page />);
    settle();
    expect(names()).toEqual(["page_view"]);
    nav.path = "/experiences/360-photo-booth-hire";
    rerender(<Page />);
    settle();
    expect(names()).toEqual(["page_view", "page_view", "service_page_view"]);
    expect(events().at(-1)![1]).toEqual({ service: "360-photo-booth-hire" });
    expect(scripts()).toBe(1);
  });

  it("gives each click exactly one event, without the number or address", () => {
    acceptAllConsent();
    const { getByText } = render(<Page />);
    settle();
    const before = events().length;
    for (const label of ["Gallery", "Enquire", "Call", "Email", "WhatsApp", "Instagram", "FAQs"]) {
      fireEvent.click(getByText(label));
    }
    expect(events().slice(before)).toEqual([
      ["primary_navigation_click", { destination: "/gallery" }],
      ["service_enquiry_click", { service: "ai-photo-booth-hire", area: "content" }],
      ["phone_click", { area: "content" }],
      ["email_click", { area: "content" }],
      ["whatsapp_click", { area: "content" }],
      ["outbound_link_click", { link_domain: "www.instagram.com", area: "content" }],
      ["footer_navigation_click", { destination: "/faq" }],
    ]);
    expect(JSON.stringify(events())).not.toMatch(/900123|hello@/);
  });

  it("reports the start of a form once, never what was typed", () => {
    acceptAllConsent();
    const { getByLabelText } = render(<Page />);
    settle();
    fireEvent.input(getByLabelText("Name"), { target: { value: "Alex" } });
    fireEvent.input(getByLabelText("Name"), { target: { value: "Alex Example" } });
    expect(events().filter(([name]) => name === "form_start")).toEqual([
      ["form_start", { form: "contact" }],
    ]);
    expect(JSON.stringify(events())).not.toContain("Alex");
  });

  it("reports each scroll step once per page", () => {
    acceptAllConsent();
    render(<Page />);
    settle();
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(window.innerHeight + 1000);
    for (const y of [300, 300, 950, 950]) {
      Object.defineProperty(window, "scrollY", { value: y, configurable: true });
      fireEvent.scroll(window);
    }
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    const steps = events().filter(([name]) => name === "scroll_depth").map(([, p]) => p.percent);
    expect(steps).toEqual([25, 50, 75, 90]);
  });

  it("cleans the page address before an event can be sent, even ahead of the first page view", () => {
    window.history.replaceState(null, "", "/?email=alex@example.com&utm_source=news");
    acceptAllConsent();
    const { getByText } = render(<Page />);
    fireEvent.click(getByText("Call"));
    window.history.replaceState(null, "", "/");
    const commands = (window.dataLayer ?? []).map((entry) => Array.from(entry as IArguments));
    const cleaned = commands.findIndex(([command]) => command === "set");
    const firstEvent = commands.findIndex(([command]) => command === "event");
    expect(cleaned).toBeGreaterThan(-1);
    expect(firstEvent).toBeGreaterThan(cleaned);
    expect(commands[cleaned]![1]).toEqual({
      page_location: expect.stringMatching(/\/\?utm_source=news$/),
    });
  });

  it.each([
    ["a direct visit", "", undefined],
    [
      "a page of this website",
      `${window.location.origin}/contact?email=alex@example.com&token=SECRET&utm_source=news#SECRET`,
      `${window.location.origin}/contact?utm_source=news`,
    ],
    [
      "another website",
      "https://mail.example/people/alex@example.com?token=SECRET&utm_content=SECRET#SECRET",
      "https://mail.example/",
    ],
    ["an Android app", "android-app://com.google.android.gm/", "android-app://com.google.android.gm/"],
  ])("cleans the previous page's address before any event: %s", (_, referrer, expected) => {
    const spy = vi.spyOn(document, "referrer", "get").mockReturnValue(referrer);
    acceptAllConsent();
    const { getByText } = render(<Page />);
    fireEvent.click(getByText("Call"));
    settle();
    spy.mockRestore();
    const commands = (window.dataLayer ?? []).map((entry) => Array.from(entry as IArguments));
    const first = commands.findIndex(([command]) => command === "set");
    expect(first).toBeLessThan(commands.findIndex(([command]) => command === "event"));
    expect((commands[first]![1] as Record<string, unknown>).page_referrer).toBe(expected);
    expect("page_referrer" in (commands[first]![1] as object)).toBe(expected !== undefined);
    expect(JSON.stringify(commands)).not.toMatch(/alex|SECRET/);
  });

  it("stops when consent is withdrawn and resumes when it is given again", () => {
    acceptAllConsent();
    const { getByText, rerender } = render(<Page />);
    settle();
    act(() => void rejectNonEssentialConsent());
    const before = events().length;
    fireEvent.click(getByText("Call"));
    nav.path = "/about";
    rerender(<Page />);
    settle();
    expect(events()).toHaveLength(before);
    act(() => void acceptAllConsent());
    settle();
    expect(names().at(-1)).toBe("page_view");
    fireEvent.click(getByText("Call"));
    expect(names().filter((name) => name === "phone_click")).toHaveLength(1);
    expect(scripts()).toBe(1);
  });
});
