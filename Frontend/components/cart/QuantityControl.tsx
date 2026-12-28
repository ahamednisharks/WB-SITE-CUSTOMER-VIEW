"use client";

import { changeQuantity, MAX_QUANTITY, useCart } from "@/lib/cart";

/** "Add to cart", which turns into a − 1 + stepper once the item is in the cart. */
export function QuantityControl({ id, name }: { id: string; name: string }) {
  const quantity = useCart()[id] ?? 0;
  const inCart = quantity > 0;

  return (
    <div
      className={`flex h-10 w-full items-center justify-between rounded-full font-body text-sm font-semibold ${
        inCart ? "bg-linen p-1 text-ink ring-1 ring-ink-faint" : ""
      }`}
    >
      {inCart && (
        <>
          <button
            key="minus"
            type="button"
            onClick={() => changeQuantity(id, -1)}
            aria-label={`Remove one ${name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-lg leading-none shadow-sm transition-colors hover:text-clay"
          >
            −
          </button>
          <span key="count" aria-live="polite">
            {quantity}
          </span>
        </>
      )}
      {/* One button for both states, so keyboard focus stays put after the first add. */}
      <button
        key="plus"
        type="button"
        onClick={() => changeQuantity(id, 1)}
        disabled={quantity >= MAX_QUANTITY}
        aria-label={inCart ? `Add one more ${name}` : `Add ${name} to cart`}
        className={
          inCart
            ? "flex h-8 w-8 items-center justify-center rounded-full bg-ink text-lg leading-none text-linen shadow-sm transition-colors hover:bg-clay disabled:opacity-30"
            : "h-full w-full rounded-full bg-ink px-3 text-xs text-linen transition-colors hover:bg-clay sm:text-sm"
        }
      >
        {inCart ? "+" : "Add to cart"}
      </button>
    </div>
  );
}
