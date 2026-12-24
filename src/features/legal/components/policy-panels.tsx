import Link from "next/link";
import { stegaClean } from "next-sanity";

import { CookieChoices } from "@/features/legal/components/cookie-choices";
import type { CookieRow } from "@/features/legal/policies/policy-text";
import type { PolicyDetails } from "@/features/legal/policies/policy-details";

const detailLink =
  "font-semibold text-neon-deep underline decoration-champagne underline-offset-4 hover:decoration-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

function ContactPanel({ rows }: { rows: PolicyDetails["rows"] }) {
  return (
    <dl className="divide-y divide-cream-line rounded-2xl border border-cream-line bg-white/80 px-5 shadow-[0_14px_36px_rgba(16,38,75,0.06)] sm:px-6">
      {rows.map(({ label, value, href }) => (
        <div key={label} className="grid gap-1 py-3.5 font-sans sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm text-secondary-text">{label}</dt>
          <dd className="text-base break-words text-navy-text">
            {!href ? (
              value
            ) : href.startsWith("/") ? (
              <Link href={href} className={detailLink}>
                {value}
              </Link>
            ) : (
              <a href={href} className={detailLink}>
                {value}
              </a>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const COLUMNS: Array<[keyof CookieRow, string]> = [
  ["purpose", "What it does"],
  ["kind", "Type"],
  ["provider", "Provider"],
  ["duration", "How long"],
  ["category", "Category"],
];

/** Cards rather than a wide table, so nothing has to be scrolled sideways on a phone. */
export function CookieList({ rows }: { rows?: Array<Partial<CookieRow> & { _key?: string }> | null }) {
  const filled = (rows ?? []).filter((row) => row.name?.trim());
  if (filled.length === 0) return null;
  return (
    <ul className="grid gap-4">
      {filled.map((row, index) => (
        <li
          key={row._key ?? index}
          className="rounded-2xl border border-cream-line bg-white/80 p-5 shadow-[0_10px_28px_rgba(16,38,75,0.05)] sm:p-6"
        >
          <h3 className="font-sans text-base font-semibold break-all text-navy-text">{row.name}</h3>
          <dl className="mt-3 grid gap-x-6 gap-y-3 font-sans text-sm sm:grid-cols-2">
            {COLUMNS.map(([field, label]) =>
              row[field]?.trim() ? (
                <div key={field} className={field === "purpose" ? "sm:col-span-2" : undefined}>
                  <dt className="text-xs text-secondary-text">{label}</dt>
                  <dd className="mt-0.5 leading-relaxed text-navy-text">{row[field]}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function PolicyPanel({ kind, details }: { kind?: string | null; details: PolicyDetails }) {
  switch (stegaClean(kind)) {
    case "contact":
      return <ContactPanel rows={details.rows} />;
    case "cookieChoices":
      return <CookieChoices />;
    case "retention":
      return details.enquiryRetention ? (
        <p className="rounded-2xl border-l-4 border-champagne bg-white/80 px-5 py-4 font-sans text-base leading-relaxed text-navy-text">
          <strong className="font-semibold">Enquiries that do not become a booking are kept for:</strong>{" "}
          {details.enquiryRetention}
        </p>
      ) : null;
    default:
      return null;
  }
}
