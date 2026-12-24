/** Approval status in the words editors see in document lists. */
export function approvalLabel(status: string | undefined): string {
  if (status === "approved") return "On the website";
  if (status === "rejected") return "Rejected";
  return "Not on the website yet";
}
