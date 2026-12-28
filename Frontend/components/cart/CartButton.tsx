"use client";

import { useRef } from "react";
import { QuantityControl } from "@/components/cart/QuantityControl";
import { CakeIcon, CartIcon, CloseIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/icons";
import { business } from "@/content/site-content";
import { clearCart, removeFromCart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/price";
import type { MenuItem } from "@/lib/site-data";

type CartLine = { item: MenuItem; quantity: number };

function orderMessage(lines: CartLine[], total: number) {
  return [
    business.whatsappMessage,
    "",
    ...lines.map(({ item, quantity }) => {
      const price = item.amount === undefined ? "price?" : formatPrice(item.amount * quantity);
      return `${quantity} x ${item.name} - ${price}`;
    }),
    "",
    `Total: ${formatPrice(total)}`,
  ].join("\n");
}

/** The header's cart icon with its item count, and the panel it opens on the right. */
export function CartButton({ menuItems }: { menuItems: MenuItem[] }) {
  const cart = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Items since taken off the menu simply drop out.
  const lines = menuItems.filter((item) => cart[item.id]).map((item) => ({ item, quantity: cart[item.id] }));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, { item, quantity }) => sum + (item.amount ?? 0) * quantity, 0);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-faint bg-ivory text-ink transition-colors hover:border-clay/40 hover:text-clay"
      >
        <CartIcon className="h-5 w-5" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-semibold text-white"
          >
            {count}
          </span>
        )}
      </button>

      {/* A modal <dialog> brings Escape-to-close, focus handling and an inert page behind it.
          It hugs its content: a sheet from the bottom on phones, a floating card on the right from sm up. */}
      <dialog
        ref={dialogRef}
        aria-labelledby="cart-heading"
        onClick={(event) => {
          // the panel's content covers the dialog, so a click on the dialog itself is on the backdrop
          if (event.target === event.currentTarget) close();
        }}
        className="mt-auto max-h-[88dvh] w-full max-w-none translate-y-full overflow-hidden rounded-t-[2rem] bg-linen text-ink shadow-[0_40px_80px_-20px_rgb(var(--rgb-espresso)/0.6)] transition-[translate,display,overlay] transition-discrete duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop:bg-espresso/45 backdrop:backdrop-blur-sm open:translate-y-0 starting:open:translate-y-full sm:mb-auto sm:ml-auto sm:mr-4 sm:mt-4 sm:max-h-[calc(100dvh-2rem)] sm:w-[27rem] sm:translate-x-[110%] sm:translate-y-0 sm:rounded-[2rem] sm:open:translate-x-0 sm:starting:open:translate-x-[110%] sm:starting:open:translate-y-0"
      >
        <div className="flex max-h-[inherit] flex-col">
          <div className="flex shrink-0 items-center gap-3.5 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun text-espresso shadow-[0_12px_22px_-12px_rgb(var(--rgb-coral)/0.9)]">
              <CartIcon className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="cart-heading" className="font-display text-2xl leading-tight">
                Your cart
              </h2>
              <p className="text-xs text-ink-dim">
                {count === 0 ? "Nothing here yet" : `${count} ${count === 1 ? "item" : "items"}`}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-ink-dim shadow-sm transition-[color,rotate] duration-300 hover:rotate-90 hover:text-clay"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {lines.length === 0 ? (
            <div className="flex flex-col items-center px-6 pb-12 pt-6 text-center">
              <span className="flex h-28 w-28 items-center justify-center rounded-full bg-blush text-clay">
                <CakeIcon className="h-12 w-12" />
              </span>
              <p className="mt-5 font-display text-xl">Your cart is empty</p>
              <p className="mt-1 text-sm text-ink-dim">Add something fresh from the menu.</p>
              <a href="#showcase" onClick={close} className="btn-sun mt-6 rounded-full px-7 py-3 text-sm font-semibold">
                See the menu
              </a>
            </div>
          ) : (
            <>
              <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-5 pt-1 sm:px-6">
                {lines.map(({ item, quantity }) => (
                  <li
                    key={item.id}
                    className="flex shrink-0 gap-3.5 rounded-3xl bg-ivory p-3 shadow-[0_14px_30px_-22px_rgb(var(--rgb-ink)/0.45)]"
                  >
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blush text-ink-dim">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                        <img src={item.image} alt="" className="h-full w-full object-cover mix-blend-multiply" />
                      ) : (
                        <CakeIcon className="h-9 w-9" />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 pt-1">
                          <p className="font-display text-base leading-snug">{item.name}</p>
                          <p className="mt-0.5 text-xs text-ink-dim">
                            {item.price ? (item.price.includes("/") ? item.price : `${item.price} each`) : "Ask for price"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-dim transition-colors hover:bg-clay/10 hover:text-clay"
                        >
                          <TrashIcon className="h-4.5 w-4.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-3 pr-1.5">
                        <div className="w-28">
                          <QuantityControl id={item.id} name={item.name} />
                        </div>
                        {item.amount !== undefined && (
                          <p className="text-base font-semibold">{formatPrice(item.amount * quantity)}</p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="shrink-0 rounded-t-[2rem] bg-ivory px-5 pb-5 pt-5 shadow-[0_-18px_36px_-28px_rgb(var(--rgb-ink)/0.5)] sm:px-6">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-ink-dim">Total</p>
                    <p className="font-display text-3xl leading-tight">{formatPrice(total)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-full border border-ink-faint px-4 py-2 text-xs font-medium text-ink-dim transition-colors hover:border-clay/40 hover:text-clay"
                  >
                    Clear cart
                  </button>
                </div>
                {business.whatsappE164 && (
                  <a
                    href={`https://wa.me/${business.whatsappE164}?text=${encodeURIComponent(orderMessage(lines, total))}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-sun mt-4 flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-semibold"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Order on WhatsApp
                  </a>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
