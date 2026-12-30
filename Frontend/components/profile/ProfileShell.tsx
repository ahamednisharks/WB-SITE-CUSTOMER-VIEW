"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { DetailsUnavailable } from "@/components/account/DetailsForm";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { SignIn, useSignInLoader } from "@/components/account/SignIn";
import { PinIcon, ReceiptIcon, UserIcon } from "@/components/ui/icons";
import { authEnabled, signOut, useAuth, type Customer } from "@/lib/auth";

const SECTIONS = [
  { href: "/profile", label: "Profile details", Icon: UserIcon },
  { href: "/profile/addresses", label: "Addresses", Icon: PinIcon },
  { href: "/profile/orders", label: "Order history", Icon: ReceiptIcon },
];

function SignInCard() {
  const loader = useSignInLoader();
  const { load } = loader;
  useEffect(() => load(), [load]);

  return (
    <div className="mx-auto mt-8 max-w-md rounded-3xl bg-ivory pt-6">
      <SignIn reason="Sign in to see your details, delivery addresses and orders." loader={loader} />
    </div>
  );
}

function Banner({ customer }: { customer: Customer }) {
  const { busy, error, run } = useAction();
  const name = customer.name ?? customer.email;

  return (
    <div className="mt-6 rounded-3xl bg-ivory p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sun text-2xl font-semibold uppercase text-espresso"
        >
          {Array.from(name)[0]}
        </span>
        <div className="min-w-0 flex-1 basis-40 break-words">
          <p className="font-display text-xl font-semibold leading-tight">{name}</p>
          <p className="text-sm text-ink-dim">{customer.email}</p>
        </div>
        <button type="button" disabled={busy} onClick={() => run(signOut)} className={quietButton}>
          Sign out
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

/** What every profile page shares: the customer's name and the menu. Its children only show to a signed-in customer. */
export function ProfileShell({ children }: { children: ReactNode }) {
  const auth = useAuth();
  // Some hosts add a slash at the end.
  const pathname = usePathname().replace(/\/$/, "");

  function content() {
    if (!authEnabled) return <p className="mt-6 text-ink-dim">Accounts are not available just now.</p>;
    if (auth.status === "loading") return <p className="mt-6 text-ink-dim">Checking your account…</p>;
    if (auth.status === "signed-out") return <SignInCard />;
    return (
      <>
        <Banner customer={auth.customer} />
        <div className="mt-5 grid gap-5 md:grid-cols-[15rem_minmax(0,1fr)] md:items-start">
          <nav aria-label="Profile" className="grid grid-cols-3 gap-1 rounded-3xl bg-ivory p-2 md:sticky md:top-36 md:grid-cols-1">
            {SECTIONS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center text-xs font-medium text-ink-dim transition-colors hover:text-clay aria-[current=page]:bg-clay/10 aria-[current=page]:text-clay md:flex-row md:gap-3 md:px-4 md:text-left md:text-sm"
              >
                <Icon className="h-5 w-5 shrink-0" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="min-w-0">{auth.customer.addresses ? children : <DetailsUnavailable />}</div>
        </div>
      </>
    );
  }

  return (
    <div className="mx-auto min-h-[70vh] max-w-5xl px-5 pb-20 pt-10 sm:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">My profile</h1>
      {content()}
    </div>
  );
}
