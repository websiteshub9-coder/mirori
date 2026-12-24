/**
 * Turns short, readable policy text into Sanity's rich text format, so the built-in policies
 * and the ones edited in Studio are the same kind of content.
 *
 * `## ` large heading, `### ` medium heading, `- ` bullet, `**bold**`, `[text](address)`.
 */

export type CookieRow = {
  name: string;
  kind: string;
  provider: string;
  purpose: string;
  duration: string;
  category: string;
};

export type PolicyPanelKind = "contact" | "retention" | "cookieChoices";
export type PolicyLine = string | { panel: PolicyPanelKind } | { cookies: CookieRow[] };

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type LinkMark = { _type: "link"; _key: string; href: string };

const INLINE = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;

function inline(text: string) {
  const children: Span[] = [];
  const markDefs: LinkMark[] = [];
  const add = (value: string, marks: string[] = []) => {
    if (value) children.push({ _type: "span", _key: `s${children.length}`, text: value, marks });
  };
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    add(text.slice(end, match.index));
    if (match[1]) add(match[1], ["strong"]);
    else {
      const key = `l${markDefs.length}`;
      markDefs.push({ _type: "link", _key: key, href: match[3]! });
      add(match[2]!, [key]);
    }
    end = match.index + match[0].length;
  }
  add(text.slice(end));
  return { children, markDefs };
}

export function policyText(lines: PolicyLine[]): Array<Record<string, unknown>> {
  return lines.map((line, index) => {
    const _key = `p${index}`;
    if (typeof line !== "string") {
      return "panel" in line
        ? { _type: "policyPanel", _key, kind: line.panel }
        : {
            _type: "cookieTable",
            _key,
            rows: line.cookies.map((row, rowIndex) => ({ _type: "cookieRow", _key: `r${rowIndex}`, ...row })),
          };
    }
    const [, mark = "", text = ""] = /^(#{2,3} |- )?([\s\S]*)$/.exec(line) ?? [];
    return {
      _type: "block",
      _key,
      style: mark === "## " ? "h2" : mark === "### " ? "h3" : "normal",
      ...(mark === "- " ? { listItem: "bullet", level: 1 } : {}),
      ...inline(text),
    };
  });
}
