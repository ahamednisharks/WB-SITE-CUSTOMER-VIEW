"use client";

import { useState } from "react";

/**
 * Small persistent, dismissible notice that the copy/contact details on the
 * page are drafts pending the owner's review — visible to real visitors, not
 * just readers of the source.
 */
export function DraftBadge() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-linen/10 bg-espresso/95 px-4 py-2 text-xs text-espresso-dim shadow-lg backdrop-blur">
      <span>Draft site — copy &amp; details pending owner review.</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss draft notice"
        className="shrink-0 text-linen/70 hover:text-linen"
      >
        &times;
      </button>
    </div>
  );
}
