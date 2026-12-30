"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorText, quietButton, useAction } from "@/components/account/form";
import { listOrders, type Order } from "@/lib/orders";
import { formatPrice } from "@/lib/price";

const STATUS: Record<Order["status"], { label: string; note: string; className: string }> = {
  new: { label: "Waiting", note: "The bakery has not confirmed this order yet.", className: "bg-gold text-espresso" },
  confirmed: { label: "Confirmed", note: "The bakery has confirmed this order.", className: "bg-[#17703a] text-white" },
  rejected: { label: "Rejected", note: "Sorry, the bakery could not take this order.", className: "bg-[#fdeceb] text-[#a3231c]" },
};

const orderedAt = (date: string) => new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function OrderCard({ order }: { order: Order }) {
  const status = STATUS[order.status];
  return (
    <li className="rounded-3xl bg-ivory p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold">Order #{order.id}</h3>
        <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
        <time dateTime={order.createdAt} className="text-sm text-ink-dim sm:ml-auto">
          {orderedAt(order.createdAt)}
        </time>
      </div>
      <p className="mt-1 text-sm text-ink-dim">{status.note}</p>

      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {order.items.map(({ name, price, quantity }, index) => (
          <li key={index} className="flex gap-3">
            <span className="w-8 shrink-0 text-ink-dim">{quantity} ×</span>
            <span className="min-w-0 flex-1 break-words">{name}</span>
            <span className="shrink-0 tabular-nums">{price === null ? "Ask for price" : formatPrice(price * quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-end justify-between gap-6 border-t border-ink-faint pt-4">
        <p className="min-w-0 break-words text-sm text-ink-dim">
          Deliver to {order.address}, {order.area}
        </p>
        <p className="shrink-0 text-right">
          <span className="block text-xs text-ink-dim">Total</span>
          <span className="font-display text-xl font-semibold">{formatPrice(order.total)}</span>
        </p>
      </div>
    </li>
  );
}

export function OrderHistory() {
  const [page, setPage] = useState<{ orders: Order[]; hasMore: boolean } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { busy, error, run } = useAction();

  useEffect(() => {
    let left = false;
    listOrders().then(
      (first) => !left && setPage(first),
      (failure: Error) => !left && setLoadError(failure.message),
    );
    return () => {
      left = true;
    };
  }, []);

  const refresh = () =>
    run(async () => {
      setLoadError(null);
      setPage(await listOrders());
    });

  const showOlder = ({ orders }: { orders: Order[] }) =>
    run(async () => {
      const next = await listOrders(orders.at(-1)?.id);
      setPage({ orders: [...orders, ...next.orders], hasMore: next.hasMore });
    });

  return (
    <section aria-labelledby="profile-orders">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h2 id="profile-orders" className="font-display text-xl font-semibold">
          Order history
        </h2>
        {(page || loadError || error) && (
          <button type="button" disabled={busy} onClick={refresh} className={quietButton}>
            {busy ? "Loading…" : "Refresh"}
          </button>
        )}
      </div>
      <ErrorText>{error ?? loadError}</ErrorText>

      {!page && !loadError && !error && <p className="mt-3 text-sm text-ink-dim">Loading your orders…</p>}
      {page?.orders.length === 0 && (
        <div className="mt-3 rounded-3xl bg-ivory px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold">No orders yet</p>
          <p className="mt-1 text-sm text-ink-dim">Your orders will show here.</p>
          <Link href="/#showcase" className="btn-sun mt-5 inline-block rounded-full px-7 py-3 text-sm font-semibold">
            See the menu
          </Link>
        </div>
      )}
      {page && page.orders.length > 0 && (
        <ul className="mt-3 flex flex-col gap-3">
          {page.orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
      {page?.hasMore && (
        <button type="button" disabled={busy} onClick={() => showOlder(page)} className={`${quietButton} mt-4`}>
          Show older orders
        </button>
      )}
    </section>
  );
}
