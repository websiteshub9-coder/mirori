import type { PolicyLine } from "./policy-text";

/**
 * Facts about the website were checked in this codebase. Facts about how the business works
 * are for Mirori to confirm: see docs/handover/client-action-checklist.md.
 */
export const PRIVACY_POLICY = {
  title: "Privacy Policy",
  eyebrow: "Your privacy",
  introduction:
    "How Mirori looks after your personal information, from your first enquiry to the photographs taken at your event.",
  lastUpdated: "2026-12-24",
  metaDescription:
    "How Mirori collects, uses and protects personal information for photo booth hire, event photography and enquiries, and the choices and rights you have.",
};

export const PRIVACY_POLICY_TEXT: PolicyLine[] = [
  "This policy explains what personal information Mirori collects, why we need it, who sees it and what you can ask us to do with it. It covers this website, our conversations with you, and the services we provide: 360° photo booth hire, AI photo booth experiences, wedding and event photography and videography, and event equipment and supplies.",
  "Personal information means any information about someone who can be identified, such as a name, an email address or a photograph.",

  "## Who we are",
  "Mirori provides event experiences for private celebrations, weddings and corporate events in London, Manchester and across the UK. In this policy, “Mirori”, “we” and “us” mean the business behind this website.",
  "We decide how and why the personal information described here is used. In data protection law, that makes us the “controller” of it.",
  { panel: "contact" },

  "## The information we collect",
  "What we collect depends on how you deal with us:",
  "- **Contact details:** your name, email address and telephone number.",
  "- **Event details:** the date, type of event, location, venue, number of guests, length of hire, budget range and the services you are interested in.",
  "- **Messages:** what you write in a form, email or WhatsApp message, and notes we make when we speak.",
  "- **Booking details:** what we have agreed with you, and records of quotations, invoices and payments.",
  "- **Photographs and video:** images made at events where we are working.",
  "- **Technical information:** details your browser sends when you visit this website, described below.",
  "Please do not send us sensitive information, such as health details, unless we need it to plan your event safely. An example is an access requirement for a guest.",
  "Most of this comes directly from you. Sometimes another person gives it to us, such as an event planner, a venue or a member of your family who is helping to organise the event.",

  "## Enquiries and quotations",
  "When you ask for a quotation, our forms ask for the details we need to give you a useful answer. Fields marked with an asterisk are required. Without them we cannot check availability or reply. Everything else is optional.",
  "The full enquiry form also asks how you heard about us. This is optional and helps us understand which recommendations bring people to Mirori.",
  "If you give us another person’s details, such as your partner’s or a venue contact’s, please let them know.",

  "## Messages, calls and WhatsApp",
  "If you email, call or send us a message, we use what you tell us to reply and to plan your event, and we keep the conversation with your enquiry or booking.",
  "WhatsApp and Instagram are run by Meta. If you contact us there, Meta also handles your information under its own privacy policy. If you would rather not use them, please use our enquiry form or email us.",

  "## Website use and technical information",
  "Like every website, ours receives some technical information when you visit, including your IP address, your type of browser and device, and the page you asked for. Our hosting provider uses it to deliver the page, keep the website secure and find faults.",
  "When you use an enquiry form, we also use your IP address for a short time to limit repeated messages, and a security check runs to tell people from automated programs. The security check is explained in our [Cookie Policy](/cookie-policy/).",
  "If Google Analytics is in use on this website, it runs only when you accept analytics cookies. It then tells us which pages are visited, how visitors arrive and which buttons are used. We do not send it your name, contact details or anything you type into a form.",

  "## Cookies and your choices",
  "You can accept, reject or choose optional cookies when you first visit, and change your mind at any time with **Cookie preferences** at the bottom of every page. Optional cookies stay off unless you agree. Our [Cookie Policy](/cookie-policy/) lists what is used, why and for how long.",

  "## Why we use your information",
  "The law asks us to have a reason, called a “lawful basis”, for each use of personal information. These are ours:",
  "- **To answer your enquiry and prepare a quotation.** You have asked us to take steps before a possible contract. If you are asking for a company or for someone else, we rely on our legitimate interest in replying to you.",
  "- **To provide what you have booked,** including planning, delivery, set-up, photography and support on the day. This is needed for our contract with you, or for our legitimate interest in providing a service booked by someone else.",
  "- **To keep business and tax records.** This is a legal obligation.",
  "- **To keep our website and services safe,** prevent spam and misuse, and deal with disputes. These are our legitimate interests in running a secure and reliable business.",
  "- **To understand how the website is used, with Google Analytics.** Only with your consent.",
  "- **To show our work,** for example an event photograph on our website or social media. We ask for permission when a person can be recognised, unless another lawful basis clearly applies.",
  "When we rely on legitimate interests, we first consider whether our reason is fair to you. You can object, as explained under “Your rights”. When we rely on consent, you can withdraw it at any time. This does not affect what was done before.",
  "We do not sell personal information, and we do not use it to make automated decisions that have a legal or similarly important effect on you.",

  "## What happens to an enquiry",
  "When you press send, the website checks the form and the security check, then emails your enquiry to the Mirori team. You receive a confirmation by email with a reference number.",
  "The website does not keep its own database of enquiries. For about ten minutes it holds a scrambled code made from your message, which cannot be turned back into your words, so that pressing send twice does not create two enquiries.",
  "The team then uses your details to check availability, ask questions and send a quotation.",

  "## How long we keep information",
  "We keep personal information only for as long as we have a good reason to:",
  "- **Enquiries that do not become a booking:** for as long as the conversation is active, and for a reasonable period afterwards in case you return to it or have a question.",
  "- **Bookings:** while we plan and provide the service, and afterwards for as long as needed for tax records, questions, complaints or legal claims.",
  "- **Photographs and video:** for the period agreed for your booking. Please ask us if you are not sure what it is.",
  "- **Your cookie choice:** your browser remembers it, and we ask again after one year.",
  "When information is no longer needed, we delete it or make it anonymous.",
  { panel: "retention" },

  "## Who we share information with",
  "We share personal information only when it is needed, with:",
  "- **Vercel,** which hosts this website.",
  "- **Resend,** which delivers enquiry emails and confirmations.",
  "- **Cloudflare,** which provides the Turnstile security check on our forms.",
  "- **Google,** if Google Analytics is in use and you have accepted analytics cookies.",
  "- **Sanity,** which stores the text and pictures shown on this website. Enquiries are not stored there.",
  "- **People who help to deliver your event,** such as photographers, technicians, venues, planners and delivery partners. They receive only what they need for their part.",
  "- **Professional advisers and authorities,** such as accountants, insurers, legal advisers, HMRC or the police, when we have a legal duty or a good reason.",
  "Companies that handle information for us may use it only to provide their service to us, except where they are responsible for it in their own right. Cloudflare, for example, also uses security signals to improve its bot detection.",

  "## Emails from us",
  "We email you to confirm your enquiry, answer questions, send quotations and organise your booking. These messages are part of the service you asked for.",
  "Sending an enquiry does not add you to a marketing list. If we ever offer news or offers by email, we will follow the rules on electronic marketing, and every message will include an easy way to stop.",

  "## Photography and video at events",
  "Photographs and video are part of what we do, and people in them can often be recognised.",
  "### If you are the host",
  "We use images from your event to provide the service you booked. Please tell your guests that photographs or video will be taken and that a photo booth will be there, and tell us before the event if anyone must not be photographed.",
  "### If you are a guest",
  "Using a photo booth is your choice. If you do not want to be photographed, tell a member of our team. If you would like a picture of you removed from a gallery or from our website, contact us with the event, the date and, if you can, the picture.",
  "### Our website and social media",
  "We choose carefully which event images we show. If you can be recognised in one and are not happy about it, tell us and we will look at it promptly.",

  "## AI photo booths",
  "An AI photo booth uses software to turn a photograph into a new, creative picture. To do this, the photograph has to be processed by the software, which may be run by a specialist provider.",
  "How long pictures are kept, and where they are processed, depends on the booth and provider used for your event. We will tell you before the event if you ask, and the people at the booth can ask our team before they take part.",
  "The purpose is to create a picture, not to find out who someone is. If an experience would ever involve recognising people by their faces, we would explain it first and ask for explicit consent.",
  "Nobody has to use an AI booth. Please do not use it with pictures of other people without their agreement.",

  "## Keeping information secure",
  "We use reasonable technical and organisational measures to protect personal information. This website uses an encrypted connection, enquiry forms are protected against automated misuse, and access to enquiries is limited to people who need it.",
  "No system can be completely secure. If something goes wrong and it is likely to put your rights at risk, we will tell you and the regulator when the law requires it.",

  "## Information sent outside the UK",
  "Some of the companies listed above work internationally, including in the United States, so your information may be processed outside the UK.",
  "When that happens, the law requires protection for it. This can be a UK government decision that the country or scheme protects personal information well enough, or a contract with terms approved for this purpose. You can ask us for more about the protection used for a particular company.",

  "## Your rights",
  "You can ask us to:",
  "- **Give you a copy** of your personal information and explain how we use it.",
  "- **Correct** information that is wrong or incomplete.",
  "- **Delete** information we no longer have a good reason to keep.",
  "- **Limit** how we use it while a question is being settled.",
  "- **Stop** using it, when we rely on legitimate interests. You can always stop direct marketing.",
  "- **Move** it: give you, or another company, the information you gave us in a common digital format, in some situations.",
  "You can also withdraw any consent you have given.",
  "To use a right, contact us in any way you like. It is free in almost all cases. We may need to check who you are, and we will normally answer within one month. Some rights have limits. If we cannot do what you ask, we will explain why.",

  "## If you are unhappy with us",
  "Please tell us first, so that we can put it right. Email us with “Data protection complaint” in the subject line, or use any other way of contacting us. We will confirm that we have received your complaint within 30 days, look into it without unnecessary delay and tell you the result.",
  "You can also complain to the UK’s data protection regulator at any time. It is the Information Commission, still widely known as the ICO, which was the Information Commissioner’s Office until September 2026. Visit [ico.org.uk/make-a-complaint](https://ico.org.uk/make-a-complaint/) or call 0303 123 1113.",

  "## Children",
  "This website and our booking service are meant for adults. We do not knowingly collect enquiries from children.",
  "Children are often guests at the celebrations we work at. We ask hosts to make sure that parents or guardians are happy for them to be photographed or to use a booth. A parent or guardian can ask us to remove a child’s picture, and we give these requests priority.",

  "## Changes to this policy",
  "We update this policy when our services, suppliers or the law change. The date at the top shows the latest version. If a change matters to people we are already working with, we will tell them directly.",

  "## Contact us about privacy",
  "For any question about this policy or your personal information, please get in touch:",
  { panel: "contact" },
];
