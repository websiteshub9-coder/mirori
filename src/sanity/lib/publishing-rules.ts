import type { Rule } from "sanity";

/**
 * One policy for the whole CMS: a rule only advises, unless it says `.error()`.
 *
 * Sanity does the opposite. A plain `rule.max(80)` blocks publishing, and so does the hidden
 * rule it adds to every choice list, so one old value could stop an editor from publishing an
 * unrelated change. Write `.error()` only for data the website cannot work without.
 */

type Node = Record<string, unknown> & { name?: string; type?: string };
type Validation = (rule: Rule, context?: unknown) => unknown;

/** These carry Sanity's own checks for unique addresses and existing references. */
const KEEPS_BUILT_IN_CHECKS = new Set(["slug", "reference"]);

const OLD_CHOICE =
  "This saved choice is no longer in the list. You can still publish. Pick another one when it suits you.";

const optionValue = (option: unknown) =>
  option && typeof option === "object" && "value" in option ? option.value : option;

function isRule(value: unknown): value is Rule {
  return Boolean(value && typeof value === "object" && "_rules" in value);
}

function withRules(rule: Rule, keep: (flag: string) => boolean, level: "error" | "warning"): Rule {
  const next = rule.clone();
  next._rules = rule._rules.filter((spec) => keep(spec.flag));
  next._level = level;
  return next;
}

function advise(node: Node): Validation {
  const authored = node.validation as Validation | undefined;
  const list = (node.options as { list?: unknown[] } | undefined)?.list;

  return (rule, context) => {
    // Sanity starts every rule as an error, which would hide whether we asked for one.
    const undecided = rule.clone();
    undecided._level = undefined;
    const rules = [authored ? authored(undecided, context) : undecided].flat(5).filter(isRule);
    return [
      // Text where a number belongs could still break a page.
      withRules(rule, (flag) => flag === "type", "error"),
      // `valid` is the hidden list rule, replaced below. `uri` is the hidden rule for web addresses,
      // left out where the field checks its own link and explains the problem in plain words.
      ...rules.map((item) =>
        withRules(
          item,
          (flag) => flag !== "valid" && !(authored && flag === "uri"),
          item._level === "error" ? "error" : "warning",
        ),
      ),
      ...(Array.isArray(list) && node.type !== "array"
        ? [
            withRules(rule, () => false, "warning").custom(
              (value: unknown) =>
                value === undefined || value === null || list.some((option) => optionValue(option) === value) || OLD_CHOICE,
            ),
          ]
        : []),
    ];
  };
}

function visit(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(visit);
  if (!value || typeof value !== "object") return value;
  const node = { ...(value as Node) };
  for (const key of ["fields", "of"]) if (node[key]) node[key] = visit(node[key]);
  const marks = node.marks as { annotations?: unknown } | undefined;
  if (marks?.annotations) node.marks = { ...marks, annotations: visit(marks.annotations) };

  const list = (node.options as { list?: unknown } | undefined)?.list;
  const hasRules = Boolean(node.validation) || Array.isArray(list) || node.type === "url";
  if (hasRules && !KEEPS_BUILT_IN_CHECKS.has(node.type ?? "")) node.validation = advise(node);
  return node;
}

export function adviseByDefault<T>(schemaTypes: T[]): T[] {
  return visit(schemaTypes) as T[];
}
