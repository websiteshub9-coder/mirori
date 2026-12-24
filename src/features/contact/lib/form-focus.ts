/**
 * Moves focus to the first field with an error, in page order.
 * Waits a tick because fields are disabled while a submission is in progress.
 */
export function focusFirstInvalidField(
  form: HTMLFormElement,
  errors: Record<string, string | undefined>,
) {
  window.setTimeout(() => {
    for (const element of Array.from(form.elements)) {
      const field = element as HTMLInputElement;
      if (field.name && errors[field.name]) {
        field.focus();
        return;
      }
    }
  }, 0);
}

/** Brings the confirmation into view: it is much shorter than the form it replaces. */
export function revealConfirmation(element: HTMLElement | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView?.({ block: "center" });
}
