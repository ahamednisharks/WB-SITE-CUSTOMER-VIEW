"use client";

import { useState } from "react";
import { AddressText, DetailsForm } from "@/components/account/DetailsForm";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { deleteAddress, makeDefaultAddress, MAX_ADDRESSES, useAuth } from "@/lib/auth";

const card = "rounded-3xl bg-ivory p-5";

export function Addresses() {
  const auth = useAuth();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const { busy, error, run } = useAction();
  if (auth.status !== "signed-in") return null;

  const addresses = auth.customer.addresses ?? [];
  const adding = editing === "new" || addresses.length === 0;
  const stopEditing = () => setEditing(null);

  return (
    <section aria-labelledby="profile-addresses">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 id="profile-addresses" className="font-display text-xl font-semibold">
          Delivery addresses
        </h2>
        {!adding && addresses.length < MAX_ADDRESSES && (
          <button type="button" disabled={busy} onClick={() => setEditing("new")} className={quietButton}>
            + Add address
          </button>
        )}
      </div>

      {adding && (
        <div className={`${card} mt-3`}>
          <p className="mb-4 font-semibold">{addresses.length === 0 ? "Add your first address" : "New address"}</p>
          <div className="max-w-md">
            <DetailsForm address="new" onSaved={stopEditing} onCancel={addresses.length === 0 ? undefined : stopEditing} />
          </div>
        </div>
      )}
      <ErrorText>{error}</ErrorText>

      <ul className="mt-3 grid gap-3 lg:grid-cols-2">
        {addresses.map((address) => (
          <li key={address.id} className={`${card} flex flex-col`}>
            {editing === address.id ? (
              <DetailsForm address={address} onSaved={stopEditing} onCancel={stopEditing} />
            ) : (
              <>
                <AddressText address={address} />
                <div className="mt-4 flex flex-wrap gap-2">
                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(() => makeDefaultAddress(address.id))}
                      aria-label={`Make address in ${address.area} the default`}
                      className={quietButton}
                    >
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
    </section>
  );
}
