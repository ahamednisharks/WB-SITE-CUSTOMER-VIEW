"use client";

import { useState } from "react";
import { AddressText, DetailsForm, DetailsUnavailable } from "@/components/account/DetailsForm";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { SignIn, type useSignInLoader } from "@/components/account/SignIn";
import { WhatsAppIcon } from "@/components/ui/icons";
import { hasOrderDetails, MAX_ADDRESSES, useAuth, type Address, type Customer } from "@/lib/auth";
import { formatPrice } from "@/lib/price";

/** Saves the order. If it throws, the error's message is shown. */
type PlaceOrder = (addressId: number) => Promise<void>;

function Confirm({
  customer,
  addresses,
  total,
  onPlaceOrder,
}: {
  customer: Customer;
  addresses: Address[];
  total: number;
  onPlaceOrder: PlaceOrder;
}) {
  const { busy, error, run } = useAction();
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [editing, setEditing] = useState<"profile" | "address" | null>(null);
  // The default comes first, and is used until they choose another.
  const chosen = addresses.find(({ id }) => id === chosenId) ?? addresses[0];

  if (editing) {
    return (
      <div className="min-h-0 overflow-y-auto px-5 pb-6 pt-1 sm:px-6">
        <DetailsForm
          key={editing}
          profile={editing === "profile" ? customer : undefined}
          address={editing === "address" ? "new" : undefined}
          onSaved={(saved) => {
            // Deliver to the address they just added: the newest has the highest id.
            if (editing === "address") setChosenId(Math.max(...(saved.addresses ?? []).map(({ id }) => id)));
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      </div>
    );
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-5 pt-1 sm:px-6">
        <div className="flex items-center justify-between gap-3 rounded-3xl bg-ivory p-4">
          <div className="min-w-0 break-words">
            <p className="text-base font-semibold">{customer.name}</p>
            <p className="text-sm text-ink-dim">+91 {customer.phone}</p>
          </div>
          <button type="button" onClick={() => setEditing("profile")} aria-label="Edit name and phone number" className={quietButton}>
            Edit
          </button>
        </div>

        <fieldset>
          <legend className="font-display text-lg">Deliver to</legend>
          <div className="mt-2 flex flex-col gap-3">
            {addresses.map((address) => (
              <label
                key={address.id}
                className="flex cursor-pointer gap-3 rounded-3xl border border-transparent bg-ivory p-4 has-checked:border-clay"
              >
                <input
                  type="radio"
                  name="deliver-to"
                  checked={address.id === chosen.id}
                  disabled={busy}
                  onChange={() => setChosenId(address.id)}
                  className="mt-1 h-4 w-4 shrink-0 accent-clay"
                />
                <AddressText address={address} />
              </label>
            ))}
          </div>
        </fieldset>
        {addresses.length < MAX_ADDRESSES && (
          <button type="button" onClick={() => setEditing("address")} className={`${quietButton} self-start`}>
            + Add another address
          </button>
        )}
      </div>

      <div className="shrink-0 rounded-t-[2rem] bg-ivory px-5 pb-5 pt-5 shadow-[0_-18px_36px_-28px_rgb(var(--rgb-ink)/0.5)] sm:px-6">
        <p className="text-xs text-ink-dim">Total</p>
        <p className="font-display text-3xl leading-tight">{formatPrice(total)}</p>
        <ErrorText>{error}</ErrorText>
        <button
          type="button"
          onClick={() => run(() => onPlaceOrder(chosen.id))}
          disabled={busy}
          className="btn-sun mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-semibold disabled:opacity-60"
        >
          <WhatsAppIcon className="h-5 w-5" />
          {busy ? "Placing your order…" : "Place order on WhatsApp"}
        </button>
      </div>
    </>
  );
}

/** The cart's second step: who the order is for and where it goes. */
export function Checkout({
  loader,
  total,
  onPlaceOrder,
  onBack,
}: {
  loader: ReturnType<typeof useSignInLoader>;
  total: number;
  onPlaceOrder: PlaceOrder;
  onBack: () => void;
}) {
  const auth = useAuth();

  function step() {
    if (auth.status === "loading") return <p className="px-5 pb-8 text-sm text-ink-dim sm:px-6">Checking your account…</p>;
    if (auth.status === "signed-out") {
      return <SignIn reason="Sign in to place your order. We need your name, phone number and delivery address." loader={loader} />;
    }
    const { customer } = auth;
    if (customer.addresses && hasOrderDetails(customer)) {
      return <Confirm customer={customer} addresses={customer.addresses} total={total} onPlaceOrder={onPlaceOrder} />;
    }
    return (
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 sm:px-6">
        {customer.addresses ? (
          <>
            <p className="text-sm text-ink-dim">Fill in your details to place the order. We save them for next time.</p>
            <DetailsForm
              profile={customer}
              address={customer.addresses.length === 0 ? "new" : undefined}
              saveLabel="Save and continue"
            />
          </>
        ) : (
          <DetailsUnavailable />
        )}
      </div>
    );
  }

  return (
    <>
      <div className="shrink-0 px-5 pb-3 sm:px-6">
        <button type="button" onClick={onBack} className={quietButton}>
          ← Back to cart
        </button>
      </div>
      {step()}
    </>
  );
}
