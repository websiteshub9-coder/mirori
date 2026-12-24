import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

export function fieldErrorId(fieldId: string): string {
  return `${fieldId}-error`;
}

/** Ties a form control (the first child) to its error message for screen readers. */
export function describeControl(
  children: ReactNode,
  { fieldId, error, required }: { fieldId: string; error?: string; required?: boolean },
): ReactNode {
  return Children.map(children, (child, index) =>
    index === 0 && isValidElement(child)
      ? cloneElement(child as ReactElement<Record<string, unknown>>, {
          "aria-required": required || undefined,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? fieldErrorId(fieldId) : undefined,
        })
      : child,
  );
}

/** Compares with the visitor's own calendar day, so an event today is still accepted. */
export function isPastDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return value < `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
