"use client";

import { useState } from "react";
import {
  definePlugin,
  useClient,
  type DocumentActionComponent,
  type DocumentActionProps,
} from "sanity";

import {
  getAiTasks,
  readField,
  saveToDraft,
  suggestText,
  type AiTask,
} from "@/sanity/lib/ai-draft";

import styles from "./ai-draft.module.css";

/** Sanity ships Agent Actions only in this API version. */
const AGENT_API_VERSION = "vX";
const MAX_NOTES = 2_000;

const createKey = () => crypto.randomUUID().replace(/-/g, "").slice(0, 12);

type Props = Pick<DocumentActionProps, "id" | "draft" | "published"> & {
  tasks: AiTask[];
  onClose: () => void;
};

export function AiDraftDialog({ id, draft, published, tasks, onClose }: Props) {
  const client = useClient({ apiVersion: AGENT_API_VERSION });
  const [taskId, setTaskId] = useState(tasks[0]!.id);
  const [notes, setNotes] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const task = tasks.find((item) => item.id === taskId) ?? tasks[0]!;
  const source = draft ?? published;
  const current = readField(source, task.field);
  const replaces = Array.isArray(current) ? current.length > 0 : Boolean(current);
  const tooLong = Boolean(task.maxLength && suggestion && suggestion.length > task.maxLength);

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      console.error("[mirori] AI draft", cause);
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  const write = () =>
    run(async () => {
      const title = String(source?.title ?? source?.question ?? "");
      setSuggestion(await suggestText(client, task, title, notes.trim()));
    }, "No text could be written. Your Sanity plan may be out of AI credits, or your account may not have access. Nothing was changed.");

  const save = () =>
    run(async () => {
      await saveToDraft(client, {
        publishedId: id,
        draft,
        published,
        task,
        text: suggestion ?? "",
        createKey,
      });
      onClose();
    }, "The text was not added, because the draft changed or could not be saved. Copy your text, close this window and try again.");

  return (
    <div className={styles.dialog}>
      <p>
        The assistant suggests text for you to check and edit. It is saved as a draft only. The
        website changes when you click Publish.
      </p>

      <label>
        What do you need?
        <select
          value={taskId}
          disabled={busy}
          onChange={(event) => {
            setTaskId(event.target.value);
            setSuggestion(null);
            setError(null);
          }}
        >
          {tasks.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Your notes
        <textarea
          rows={4}
          maxLength={MAX_NOTES}
          value={notes}
          disabled={busy}
          placeholder={task.notesHint}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      <p className={styles.hint}>Do not enter customers’ names, contact details or private facts.</p>

      {suggestion === null ? null : (
        <label>
          Check and edit the suggestion
          <textarea
            rows={task.format === "article" ? 16 : 4}
            value={suggestion}
            disabled={busy}
            onChange={(event) => setSuggestion(event.target.value)}
          />
          <span className={styles.hint}>
            {task.maxLength
              ? `${suggestion.length} of ${task.maxLength} characters.`
              : "Lines that start with ## become headings."}{" "}
            {replaces ? "This replaces the text now in this field." : ""}
          </span>
        </label>
      )}

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}

      <div className={styles.actions}>
        <button type="button" disabled={busy} onClick={() => void write()}>
          {busy ? "Please wait…" : suggestion === null ? "Write a suggestion" : "Try again"}
        </button>
        {suggestion === null ? null : (
          <button
            type="button"
            className={styles.primary}
            disabled={busy || tooLong || !suggestion.trim()}
            onClick={() => void save()}
          >
            I have checked it, add to draft
          </button>
        )}
      </div>
    </div>
  );
}

const AiDraftAction: DocumentActionComponent = ({ id, type, draft, published, version }) => {
  const [open, setOpen] = useState(false);
  const tasks = getAiTasks(type);
  if (tasks.length === 0 || version) return null;
  const isNew = !draft && !published;
  return {
    label: "Write with AI",
    title: isNew ? "Add a title first" : "Get a suggestion to check and edit",
    disabled: isNew,
    onHandle: () => setOpen(true),
    dialog: open && {
      type: "dialog",
      header: "Write with AI",
      onClose: () => setOpen(false),
      content: (
        <AiDraftDialog
          id={id}
          draft={draft}
          published={published}
          tasks={tasks}
          onClose={() => setOpen(false)}
        />
      ),
    },
  };
};
AiDraftAction.displayName = "AiDraftAction";

/**
 * Off unless NEXT_PUBLIC_MIRORI_AI_DRAFTS=true, because each suggestion uses AI credits of the
 * client's Sanity plan. Uses the editor's own Sanity sign-in, so there is no API key.
 */
export function isAiDraftingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_MIRORI_AI_DRAFTS === "true";
}

export const aiDraftPlugin = definePlugin({
  name: "mirori-ai-draft",
  document: {
    actions: (actions, { schemaType }) =>
      getAiTasks(schemaType).length > 0 ? [...actions, AiDraftAction] : actions,
  },
});
