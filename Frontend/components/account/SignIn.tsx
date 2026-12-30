"use client";

import { useCallback, useState } from "react";
import { ErrorText, useAction } from "@/components/account/form";
import { GoogleIcon } from "@/components/ui/icons";
import { loadFirebase, signInWithGoogle } from "@/lib/auth";

/** Call `load` before showing <SignIn>, so that pressing its button can open Google's window at once. */
export function useSignInLoader() {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(() => {
    loadFirebase().then(
      () => {
        setLoadError(null);
        setReady(true);
      },
      () => setLoadError("Sign-in could not load. Check your connection and try again."),
    );
  }, []);
  return { ready, loadError, load };
}

export function SignIn({
  reason,
  loader,
  onSignedIn,
}: {
  reason: string;
  loader: ReturnType<typeof useSignInLoader>;
  onSignedIn?: () => void;
}) {
  const { ready, loadError, load } = loader;
  const { busy, error, run } = useAction();

  return (
    <div className="px-5 pb-8 pt-1 sm:px-6">
      <p className="text-sm text-ink-dim">{reason}</p>
      <button
        type="button"
        disabled={(!ready && !loadError) || busy}
        onClick={() => (ready ? run(() => signInWithGoogle().then(onSignedIn)) : load())}
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl border border-ink-faint bg-white px-6 py-4 text-base font-semibold text-[#1f1f1f] transition-shadow hover:shadow-md disabled:opacity-60"
      >
        {!loadError && <GoogleIcon className="h-5 w-5" />}
        {busy ? "Waiting for Google…" : loadError ? "Try again" : "Continue with Google"}
      </button>
      <ErrorText>{error ?? loadError}</ErrorText>
    </div>
  );
}
