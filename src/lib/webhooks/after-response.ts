import { after } from "next/server";

/**
 * Runs work once the visitor has their answer, so a slow integration cannot hold up a form.
 * Outside a request (tests, scripts) it starts at once.
 */
export function runAfterResponse(task: () => Promise<unknown>): void {
  const safely = async () => {
    try {
      await task();
    } catch (error) {
      console.error("[after-response] failed", { error: error instanceof Error ? error.name : "" });
    }
  };
  try {
    after(safely);
  } catch {
    void safely();
  }
}
