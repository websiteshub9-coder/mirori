/** Accent phrases must be copied exactly from the heading they highlight. */
export function accentWithin(headingField: string, label: string) {
  return (value: string | undefined, context: { document?: unknown }) => {
    if (!value) return true;
    const heading = (context.document as Record<string, unknown> | undefined)?.[headingField];
    if (typeof heading !== "string" || !heading.includes(value)) {
      return `The accent must be copied exactly from the ${label}.`;
    }
    return true;
  };
}
