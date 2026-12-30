"use client";

import { useState } from "react";
import { DetailsForm } from "@/components/account/DetailsForm";
import { quietButton } from "@/components/account/form";
import { useAuth } from "@/lib/auth";

export function ProfileDetails() {
  const auth = useAuth();
  const [editing, setEditing] = useState(false);
  if (auth.status !== "signed-in") return null;

  const { customer } = auth;
  const incomplete = !customer.name || !customer.phone;
  const rows = [
    ["Name", customer.name],
    ["Phone number", `+91 ${customer.phone}`],
    ["Email", customer.email],
  ];

  return (
    <section aria-labelledby="profile-details" className="rounded-3xl bg-ivory p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="profile-details" className="font-display text-xl font-semibold">
          Profile details
        </h2>
        {!editing && !incomplete && (
          <button type="button" onClick={() => setEditing(true)} aria-label="Edit name and phone number" className={quietButton}>
            Edit
          </button>
        )}
      </div>
      {editing || incomplete ? (
        <div className="mt-4 max-w-md">
          {incomplete && <p className="mb-4 text-sm text-ink-dim">We need your name and phone number when you order.</p>}
          <DetailsForm profile={customer} onSaved={() => setEditing(false)} onCancel={incomplete ? undefined : () => setEditing(false)} />
        </div>
      ) : (
        <dl className="mt-3 divide-y divide-ink-faint">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-0.5 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="text-sm text-ink-dim">{label}</dt>
              <dd className="break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
