"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { SignIn, useSignInLoader } from "@/components/account/SignIn";
import { UserIcon } from "@/components/ui/icons";
import { SidePanel } from "@/components/ui/SidePanel";
import { authEnabled, useAuth } from "@/lib/auth";

const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-faint bg-ivory text-ink transition-colors hover:border-clay/40 hover:text-clay";

/** The header's account icon. It goes to the profile page, or opens a panel for signing in first. */
export function AccountButton() {
  const auth = useAuth();
  const router = useRouter();
  const panelRef = useRef<HTMLDialogElement>(null);
  const loader = useSignInLoader();

  if (!authEnabled) return null;

  if (auth.status !== "signed-out") {
    const name = auth.status === "signed-in" && (auth.customer.name ?? auth.customer.email);
    return (
      <Link href="/profile" aria-label={name ? `Your profile, ${name}` : "Your profile"} className={iconButton}>
        {name ? (
          <span aria-hidden="true" className="text-base font-semibold uppercase">
            {Array.from(name)[0]}
          </span>
        ) : (
          <UserIcon className="h-5 w-5" />
        )}
      </Link>
    );
  }

  function open() {
    panelRef.current?.showModal();
    loader.load();
  }

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" aria-label="Sign in" className={iconButton}>
        <UserIcon className="h-5 w-5" />
      </button>
      <SidePanel
        ref={panelRef}
        id="account"
        icon={<UserIcon className="h-6 w-6" />}
        title="Sign in"
        subtitle="The Wonder Bakery"
        closeLabel="Close sign-in panel"
      >
        <SignIn
          reason="Sign in to save your details and see your orders."
          loader={loader}
          onSignedIn={() => router.push("/profile")}
        />
      </SidePanel>
    </>
  );
}
