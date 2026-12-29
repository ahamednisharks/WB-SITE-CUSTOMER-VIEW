"use client";

import { useRef, useState } from "react";
import { AddressText, DetailsForm, DetailsUnavailable } from "@/components/account/DetailsForm";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { SignIn, useSignInLoader } from "@/components/account/SignIn";
import { UserIcon } from "@/components/ui/icons";
import { SidePanel } from "@/components/ui/SidePanel";
import {
  authEnabled,
  deleteAddress,
  hasOrderDetails,
  makeDefaultAddress,
  MAX_ADDRESSES,
  signOut,
  useAuth,
  type Address,
  type Customer,
} from "@/lib/auth";

const card = "rounded-3xl bg-ivory p-4";

function Addresses({ addresses }: { addresses: Address[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { busy, error, run } = useAction();
  const stopEditing = () => setEditing(null);

  return (
    <section aria-labelledby="account-addresses">
      <h3 id="account-addresses" className="font-display text-lg">
        Delivery addresses
      </h3>
      <ul className="mt-2 flex flex-col gap-3">
        {addresses.map((address) => (
          <li key={address.id} className={card}>
            {editing === address.id ? (
              <DetailsForm address={address} onSaved={stopEditing} onCancel={stopEditing} />
            ) : (
              <>
                <AddressText address={address} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {!address.isDefault && (
                    <button type="button" disabled={busy} onClick={() => run(() => makeDefaultAddress(address.id))} className={quietButton}>
                      Make default
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setEditing(address.id)}
                    aria-label={`Edit address in ${address.area}`}
                    className={quietButton}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => deleteAddress(address.id))}
                    aria-label={`Remove address in ${address.area}`}
                    className={quietButton}
                  >
                    Remove
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <ErrorText>{error}</ErrorText>
      {editing === "new" ? (
        <div className={`${card} mt-3`}>
          <DetailsForm address="new" onSaved={stopEditing} onCancel={stopEditing} />
        </div>
      ) : (
        addresses.length < MAX_ADDRESSES && (
          <button type="button" disabled={busy} onClick={() => setEditing("new")} className={`${quietButton} mt-3`}>
            + Add another address
          </button>
        )
      )}
    </section>
  );
}

function Details({ customer }: { customer: Customer }) {
  const [editing, setEditing] = useState(false);

  if (!customer.addresses) return <DetailsUnavailable />;
  if (!hasOrderDetails(customer)) {
    return (
      <>
        <p className="text-sm text-ink-dim">Fill in your details once, and they are ready every time you order.</p>
        <DetailsForm profile={customer} address={customer.addresses.length === 0 ? "new" : undefined} saveLabel="Save details" />
      </>
    );
  }
  return (
    <>
      <div className={card}>
        {editing ? (
          <DetailsForm profile={customer} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 break-words">
              <p className="text-base font-semibold">{customer.name}</p>
              <p className="text-sm text-ink-dim">+91 {customer.phone}</p>
            </div>
            <button type="button" onClick={() => setEditing(true)} aria-label="Edit name and phone number" className={quietButton}>
              Edit
            </button>
          </div>
        )}
      </div>
      <Addresses addresses={customer.addresses} />
    </>
  );
}

function Account({ customer }: { customer: Customer }) {
  const { busy, error, run } = useAction();

  return (
    <div className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 sm:px-6">
      <Details customer={customer} />
      <div>
        <button type="button" disabled={busy} onClick={() => run(signOut)} className={quietButton}>
          Sign out
        </button>
        <ErrorText>{error}</ErrorText>
      </div>
    </div>
  );
}

/** The header's account icon, and the panel it opens for signing in or managing the account. */
export function AccountButton() {
  const auth = useAuth();
  const panelRef = useRef<HTMLDialogElement>(null);
  const loader = useSignInLoader();

  if (!authEnabled) return null;

  function open() {
    panelRef.current?.showModal();
    loader.load();
  }

  const customer = auth.status === "signed-in" ? auth.customer : null;
  const name = customer && (customer.name ?? customer.email);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={name ? `Your account, ${name}` : "Sign in"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-faint bg-ivory text-ink transition-colors hover:border-clay/40 hover:text-clay"
      >
        {name ? (
          <span aria-hidden="true" className="text-base font-semibold uppercase">
            {Array.from(name)[0]}
          </span>
        ) : (
          <UserIcon className="h-5 w-5" />
        )}
      </button>

      <SidePanel
        ref={panelRef}
        id="account"
        icon={<UserIcon className="h-6 w-6" />}
        title={name ?? "Sign in"}
        subtitle={customer ? customer.email : "The Wonder Bakery"}
        closeLabel="Close account panel"
      >
        {auth.status === "loading" && <p className="px-5 pb-8 text-sm text-ink-dim sm:px-6">Checking your account…</p>}
        {auth.status === "signed-out" && (
          <SignIn reason="Sign in to save your details and delivery addresses for ordering." loader={loader} />
        )}
        {auth.status === "signed-in" && <Account customer={auth.customer} />}
      </SidePanel>
    </>
  );
}
