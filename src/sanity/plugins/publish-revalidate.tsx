"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { definePlugin, useClient, useCurrentUser } from "sanity";

import { isWebsiteContentType } from "@/lib/sanity/revalidate-map";

import styles from "./publish-revalidate.module.css";

type Change = { id: string; type: string };
type Status =
  | { state: "idle" }
  | { state: "working" }
  | { state: "done" }
  | { state: "failed"; changes: Change[] };

/** Groups the documents of one publish (a release can hold several). */
const SETTLE_MS = 600;
const DONE_VISIBLE_MS = 7_000;

async function refreshWebsite(change: Change): Promise<boolean> {
  try {
    const response = await fetch("/api/studio/revalidate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(change),
      signal: AbortSignal.timeout(20_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Watches for this editor's own publish, unpublish and delete actions, refreshes the website
 * and says plainly whether that worked. Drafts are ignored.
 */
export function PublishStatus() {
  const client = useClient({ apiVersion: "2025-01-01" });
  const userId = useCurrentUser()?.id;
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const queue = useRef(new Map<string, Change>());
  const latestRun = useRef(0);

  const refresh = useCallback(async (changes: Change[]) => {
    const run = ++latestRun.current;
    setStatus({ state: "working" });
    const results = await Promise.all(changes.map(refreshWebsite));
    const failed = changes.filter((_, index) => !results[index]);
    if (failed.length) console.error("[mirori] website refresh failed", failed);
    if (run !== latestRun.current) return;
    setStatus(failed.length ? { state: "failed", changes: failed } : { state: "done" });
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const pending = queue.current;
    const subscription = client
      .listen(
        `*[!(_id in path("drafts.**")) && !(_id in path("versions.**"))]`,
        {},
        {
          events: ["mutation"],
          includeResult: true,
          includePreviousRevision: true,
          visibility: "query",
        },
      )
      .subscribe({
        next: (event) => {
          if (event.type !== "mutation" || !userId || event.identity !== userId) return;
          const type = event.result?._type ?? event.previous?._type;
          if (!isWebsiteContentType(type)) return;
          pending.set(event.documentId, { id: event.documentId, type });
          clearTimeout(timer);
          timer = setTimeout(() => {
            const changes = [...pending.values()];
            pending.clear();
            void refresh(changes);
          }, SETTLE_MS);
        },
        error: (error) => console.error("[mirori] publish listener stopped", error),
      });

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, [client, refresh, userId]);

  useEffect(() => {
    if (status.state !== "done") return;
    const timer = setTimeout(() => setStatus({ state: "idle" }), DONE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {status.state === "working" ? (
        <p className={styles.card}>Published. Refreshing the website…</p>
      ) : null}
      {status.state === "done" ? (
        <p className={`${styles.card} ${styles.done}`}>
          Website refreshed. Visitors now see the published version.
        </p>
      ) : null}
      {status.state === "failed" ? (
        <div className={`${styles.card} ${styles.failed}`}>
          <p>
            <strong>Your change is published, but the website could not be refreshed yet.</strong>{" "}
            Your content is safe. Try again, or check the page in a few minutes.
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => void refresh(status.changes)}>
              Try again
            </button>
            <button type="button" onClick={() => setStatus({ state: "idle" })}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const publishRevalidatePlugin = definePlugin({
  name: "mirori-publish-revalidate",
  studio: {
    components: {
      layout: (props) => (
        <>
          {props.renderDefault(props)}
          <PublishStatus />
        </>
      ),
    },
  },
});
