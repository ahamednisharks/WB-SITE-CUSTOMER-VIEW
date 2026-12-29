import { useState } from "react";

/** Small pieces shared by the account panel and the checkout. */

export const quietButton =
  "rounded-full border border-ink-faint px-4 py-2 text-xs font-medium text-ink-dim transition-colors hover:border-clay/40 hover:text-clay disabled:opacity-60";

/** Runs one action at a time, keeping its error message to show. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, setError, run };
}

export function ErrorText({ id, children }: { id?: string; children: string | null }) {
  return (
    <p id={id} role="alert" className={children ? "mt-3 text-sm text-clay" : "sr-only"}>
      {children}
    </p>
  );
}
