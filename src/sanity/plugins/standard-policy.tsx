"use client";

import { useState } from "react";
import { definePlugin, useClient, type DocumentActionComponent } from "sanity";

import { getBuiltInPolicy, isPlaceholderPolicy } from "@/features/legal/policies";
import { apiVersion } from "@/sanity/env";
import type { LegalPageContent } from "@/types/content";

/** The fields that make up the complete standard policy, ready to be edited. */
export function standardPolicyFields(slug: string | null | undefined) {
  const policy = getBuiltInPolicy(slug);
  if (!policy) return null;
  const { title, eyebrow, introduction, lastUpdated, body, seo } = policy;
  return { title, eyebrow, introduction, lastUpdated, body, seo: { _type: "seo", ...seo } };
}

/** Puts the built-in policy into the draft. Nothing is public until an editor publishes it. */
export const StandardPolicyAction: DocumentActionComponent = ({ id, draft, published, version }) => {
  const client = useClient({ apiVersion });
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const source = draft ?? published;
  const fields = standardPolicyFields((source?.slug as { current?: string } | undefined)?.current);
  if (!source || !fields || version) return null;

  const replacesText = !isPlaceholderPolicy(source as unknown as LegalPageContent);

  async function apply() {
    setState("busy");
    const draftId = `drafts.${id}`;
    try {
      const { _rev, _createdAt, _updatedAt, ...copy } = source!;
      void [_rev, _createdAt, _updatedAt];
      await client
        .transaction()
        .createIfNotExists({ ...copy, _id: draftId, _type: source!._type })
        .patch(draftId, (patch) => patch.set(fields!).unset(["reviewNote", "bodyPlain"]))
        .commit();
      setState("idle");
      setOpen(false);
    } catch (cause) {
      console.error("[mirori] standard policy", cause);
      setState("failed");
    }
  }

  return {
    label: "Use the standard text",
    title: "Fill this policy with the complete text that comes with the website",
    onHandle: () => {
      setState("idle");
      setOpen(true);
    },
    dialog: open && {
      type: "confirm",
      tone: replacesText ? "caution" : "default",
      message:
        state === "failed"
          ? "The text could not be added. Nothing was changed. Please try again."
          : replacesText
            ? "This replaces the text of your draft with the complete standard policy. The published page does not change until you click Publish, and you can go back with History."
            : "This fills your draft with the complete standard policy, so that you can edit it. The published page does not change until you click Publish.",
      confirmButtonText: state === "busy" ? "Please wait…" : "Use the standard text",
      onConfirm: () => void (state === "busy" ? undefined : apply()),
      onCancel: () => setOpen(false),
    },
  };
};
StandardPolicyAction.displayName = "StandardPolicyAction";

export const standardPolicyPlugin = definePlugin({
  name: "mirori-standard-policy",
  document: {
    actions: (actions, { schemaType }) =>
      schemaType === "legalPage" ? [...actions, StandardPolicyAction] : actions,
  },
});
