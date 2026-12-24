import type { CookieRow, PolicyLine } from "./policy-text";

/** Every entry was checked against the code or the provider's own documentation. */
export const COOKIE_ROWS: CookieRow[] = [
  {
    name: "mirori_cookie_consent_v1",
    kind: "Browser storage (local)",
    provider: "Mirori",
    purpose: "Remembers your cookie choice, so that we do not ask on every page.",
    duration: "We ask again after 1 year",
    category: "Necessary",
  },
  {
    name: "mirori_whatsapp_welcome_dismissed_v1",
    kind: "Browser storage (session)",
    provider: "Mirori",
    purpose: "Saved only if you close the WhatsApp message box, so that it stays closed.",
    duration: "Until you close the tab",
    category: "Necessary",
  },
  {
    name: "Cloudflare Turnstile",
    kind: "Security check",
    provider: "Cloudflare",
    purpose: "Runs on pages with an enquiry form and tells people from automated programs.",
    duration: "While the form is open",
    category: "Necessary",
  },
  {
    name: "_ga",
    kind: "Cookie",
    provider: "Google Analytics, set on our website",
    purpose: "Tells one visitor from another with a random number, to count visits.",
    duration: "2 years",
    category: "Analytics, only if you accept",
  },
  {
    name: "_ga_ followed by our Analytics number",
    kind: "Cookie",
    provider: "Google Analytics, set on our website",
    purpose: "Keeps track of the current visit.",
    duration: "2 years",
    category: "Analytics, only if you accept",
  },
];

export const COOKIE_POLICY = {
  title: "Cookie Policy",
  eyebrow: "Cookies and choices",
  introduction:
    "What this website stores on your device, why it does so, and how you stay in control of it.",
  lastUpdated: "2026-12-24",
  metaDescription:
    "Which cookies and browser storage the Mirori website uses, what they do, how long they last and how to accept, reject or change your choice.",
};

export const COOKIE_POLICY_TEXT: PolicyLine[] = [
  "We keep cookies to a minimum. Optional ones stay off unless you agree, and the website works in full if you say no.",

  "## What cookies and similar technologies are",
  "A **cookie** is a small text file that a website saves in your browser and that is sent back when you return.",
  "**Browser storage** does a similar job but stays in your browser and is not sent with every page. “Local” storage stays until it is removed. “Session” storage disappears when you close the tab.",
  "Some websites also run **scripts** from other companies, such as a security check. They may read technical details of your device without saving anything.",
  "The same rules apply to all of these, so this policy covers them together.",

  "## Your choices at a glance",
  "Your current choice is shown here. You can change it whenever you like.",
  { panel: "cookieChoices" },

  "## What this website uses",
  "This list covers everything our website saves or runs for visitors:",
  { cookies: COOKIE_ROWS },
  "The two Google Analytics cookies are saved only when Google Analytics is in use on this website and you have accepted analytics. Mirori’s own team sees some extra storage when signed in to the website’s editing area. Visitors do not.",

  "## Necessary",
  "These make the website work, keep it secure or remember something you asked for. They cannot be switched off in our settings, because the website needs them, and they are not used to follow you.",
  "### Remembering your choice",
  "When you accept, reject or save preferences, we store that decision in your browser, with the date. Without it, we would have to ask you on every page.",
  "### Protecting our forms",
  "Our enquiry forms use Cloudflare Turnstile to stop automated spam. It looks at technical signals, such as your IP address and details of your browser and connection. We have not set it up to save a cookie on our website. Cloudflare explains more in its [Turnstile privacy notice](https://www.cloudflare.com/turnstile-privacy-policy/).",

  "## Analytics",
  "Analytics helps us see which pages are useful and what to improve. When we use it, we use **Google Analytics 4**.",
  "- It loads only after you accept analytics. Before that, and if you reject it, nothing is requested from Google and nothing is sent.",
  "- It records things like pages viewed, how far a page is scrolled, and clicks on buttons, links and photographs.",
  "- We do not send it your name, email address, telephone number or anything you type into a form. We also remove private details from page addresses.",
  "- If you withdraw your consent, tracking stops at once and we delete the Google Analytics cookies from our website.",
  "Google explains how it handles this information in [How Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites).",

  "## Marketing",
  "We do not use advertising or marketing cookies at the moment. The preferences include this category so that your choice is already known if that ever changes. We would update this policy first.",

  "## How to accept, reject or choose",
  "On your first visit, a message at the bottom of the page gives you three options:",
  "- **Accept** switches on all optional categories.",
  "- **Reject** keeps them all off. Only what is necessary remains.",
  "- **Preferences** lets you decide for each category.",
  "Until you choose, optional cookies stay off. The exact words on the buttons may vary.",

  "## How to change your mind",
  "Select **Cookie preferences** at the bottom of any page, or use the button above. Your new choice works straight away on every page.",
  "Your choice belongs to the browser and device you are using. If you use another one, or clear your browser’s data, we will ask you again. We also ask again after one year, or if we change the cookies we use.",

  "## Other companies’ websites",
  "Our pages link to services such as Instagram and WhatsApp. They are ordinary links, so those companies do not place cookies through our pages. If you follow a link, their own cookie and privacy policies apply.",

  "## Controls in your browser",
  "Every browser lets you see, block and delete cookies and stored data, usually under **Settings** and then **Privacy**. You can also use a private window, which removes them when you close it.",
  "If you block all storage, the website still works, but it cannot remember your cookie choice.",

  "## Changes and questions",
  "We update this policy when the cookies or services we use change. The date at the top shows the latest version. Our [Privacy Policy](/privacy-policy/) explains how we handle personal information in general.",
  "If anything here is unclear, please ask us:",
  { panel: "contact" },
];
