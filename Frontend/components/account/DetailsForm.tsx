"use client";

import { useId, useState, type FormEvent, type InputHTMLAttributes } from "react";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { parseMobile, reloadCustomer, saveAddress, saveProfile, type Address, type Customer } from "@/lib/auth";

const fieldBox = "mt-1.5 flex items-center rounded-2xl border border-ink-faint bg-ivory focus-within:border-clay";
const fieldInput = "min-w-0 flex-1 rounded-2xl bg-transparent px-4 py-3 text-base outline-none";

function Field({
  label,
  prefix,
  ...input
}: { label: string; prefix?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <div className={fieldBox}>
        {prefix && <span className="pl-4 text-base text-ink-dim">{prefix}</span>}
        <input id={id} required className={fieldInput} {...input} />
      </div>
    </div>
  );
}

/** Asks for the customer's name and number, a delivery address, or both. Every field is required. */
export function DetailsForm({
  profile,
  address,
  saveLabel = "Save",
  onSaved,
  onCancel,
}: {
  /** Pass the customer to ask for their name and number. */
  profile?: Customer;
  /** An address to edit, or "new" to ask for another one. */
  address?: Address | "new";
  saveLabel?: string;
  onSaved?: (customer: Customer) => void;
  onCancel?: () => void;
}) {
  const { busy, error, setError, run } = useAction();
  const saved = address === "new" ? undefined : address;
  const [values, setValues] = useState({
    name: profile?.name ?? "",
    phone: profile?.phone ?? "",
    area: saved?.area ?? "",
    address: saved?.address ?? "",
    landmark: saved?.landmark ?? "",
  });
  const bind = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [key]: event.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const phone = parseMobile(values.phone);
    if (profile && !phone) return setError("Enter a 10-digit mobile number.");
    void run(async () => {
      let customer: Customer | undefined;
      if (profile && phone) customer = await saveProfile({ name: values.name, phone });
      if (address) {
        const { area, address: street, landmark } = values;
        customer = await saveAddress({ area, address: street, landmark }, saved?.id);
      }
      if (customer) onSaved?.(customer);
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {profile && (
        <>
          <Field label="Name" autoComplete="name" maxLength={80} {...bind("name")} />
          <Field label="Phone number" type="tel" prefix="+91" autoComplete="tel-national" {...bind("phone")} />
        </>
      )}
      {address && (
        <>
          <Field label="Area" placeholder="Street or locality" maxLength={80} {...bind("area")} />
          <Field label="Address" placeholder="House number and street" autoComplete="street-address" maxLength={300} {...bind("address")} />
          <Field label="Landmark" placeholder="Something nearby" maxLength={120} {...bind("landmark")} />
        </>
      )}
      <div>
        <div className="flex items-center gap-3">
          <button type="submit" disabled={busy} className="btn-sun rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-60">
            {busy ? "Saving…" : saveLabel}
          </button>
          {onCancel && (
            <button type="button" disabled={busy} onClick={onCancel} className={quietButton}>
              Cancel
            </button>
          )}
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
    </form>
  );
}

/** Shown when the API couldn't be reached, so we don't know what is saved. */
export function DetailsUnavailable() {
  const { busy, error, run } = useAction();
  return (
    <div>
      <p className="text-sm text-ink-dim">We could not load your details just now.</p>
      <button type="button" disabled={busy} onClick={() => run(reloadCustomer)} className={`${quietButton} mt-3`}>
        {busy ? "Loading…" : "Try again"}
      </button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function AddressText({ address }: { address: Address }) {
  return (
    <div className="min-w-0 flex-1 break-words">
      <p className="text-base font-semibold">
        {address.area}
        {address.isDefault && (
          <span className="ml-2 rounded-full bg-sun px-2.5 py-0.5 align-middle text-[11px] font-semibold text-espresso">Default</span>
        )}
      </p>
      <p className="text-sm text-ink-dim">{address.address}</p>
      <p className="text-sm text-ink-dim">Landmark: {address.landmark}</p>
    </div>
  );
}
