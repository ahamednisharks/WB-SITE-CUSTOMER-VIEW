"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSignInLoader } from "@/components/account/SignIn";
import { Checkout } from "@/components/cart/Checkout";
import { OrderPlaced } from "@/components/cart/OrderPlaced";
import { QuantityControl } from "@/components/cart/QuantityControl";
import { CakeIcon, CartIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/icons";
import { SidePanel } from "@/components/ui/SidePanel";
import { business } from "@/content/site-content";
import { authEnabled } from "@/lib/auth";
import { clearCart, removeFromCart, useCart } from "@/lib/cart";
import { placeOrder, type Order } from "@/lib/orders";
import { formatPrice } from "@/lib/price";
import type { MenuItem } from "@/lib/site-data";

/** A saved order, or only the cart's items when there is no sign-in. */
type Message = Pick<Order, "items" | "total"> & Partial<Order>;

const orderButton = "btn-sun mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-semibold";

function whatsappHref({ items, total, ...order }: Message) {
  const message = [
    business.whatsappMessage,
    ...(order.id ? [`Order #${order.id}`] : []),
    "",
    ...items.map(({ name, price, quantity }) => `${quantity} x ${name} - ${price === null ? "price?" : formatPrice(price * quantity)}`),
    "",
    `Total: ${formatPrice(total)}`,
    ...(order.id
      ? [
          "",
          `Name: ${order.name}`,
          `Phone: +91 ${order.phone}`,
          `Area: ${order.area}`,
          `Address: ${order.address}`,
          `Landmark: ${order.landmark}`,
        ]
      : []),
  ].join("\n");
  return `https://wa.me/${business.whatsappE164}?text=${encodeURIComponent(message)}`;
}

/** The header's cart icon with its item count, and the panel it opens on the right. */
export function CartButton({ menuItems }: { menuItems: MenuItem[] }) {
  const cart = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [placed, setPlaced] = useState<{ order: Order; shownTotal: number } | null>(null);
  const signInLoader = useSignInLoader();

  // Items since taken off the menu simply drop out.
  const lines = menuItems.filter((item) => cart[item.id]).map((item) => ({ item, quantity: cart[item.id] }));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, { item, quantity }) => sum + (item.amount ?? 0) * quantity, 0);
  const close = () => dialogRef.current?.close();

  function open() {
    // They have started another order since the last one.
    if (count > 0) setPlaced(null);
    dialogRef.current?.showModal();
  }

  function startCheckout() {
    setCheckingOut(true);
    signInLoader.load();
  }

  async function submitOrder(addressId: number) {
    const order = await placeOrder({ addressId, items: lines.map(({ item, quantity }) => ({ id: item.id, quantity })) });
    setPlaced({ order, shownTotal: total });
    setCheckingOut(false);
    clearCart();
    window.open(whatsappHref(order), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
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

      <SidePanel
        ref={dialogRef}
        id="cart"
        icon={<CartIcon className="h-6 w-6" />}
        title={placed ? "Order placed" : checkingOut && count > 0 ? "Place order" : "Your cart"}
        subtitle={placed ? `Order #${placed.order.id}` : count === 0 ? "Nothing here yet" : `${count} ${count === 1 ? "item" : "items"}`}
        closeLabel="Close cart"
      >
        {placed ? (
          <OrderPlaced {...placed} whatsappHref={whatsappHref(placed.order)} onClose={close} />
        ) : lines.length === 0 ? (
          <div className="flex flex-col items-center px-6 pb-12 pt-6 text-center">
            <span className="flex h-28 w-28 items-center justify-center rounded-full bg-blush text-clay">
              <CakeIcon className="h-12 w-12" />
            </span>
            <p className="mt-5 font-display text-xl">Your cart is empty</p>
            <p className="mt-1 text-sm text-ink-dim">Add something fresh from the menu.</p>
            <Link href="/#showcase" onClick={close} className="btn-sun mt-6 rounded-full px-7 py-3 text-sm font-semibold">
              See the menu
            </Link>
          </div>
        ) : checkingOut ? (
          <Checkout loader={signInLoader} total={total} onPlaceOrder={submitOrder} onBack={() => setCheckingOut(false)} />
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
              {business.whatsappE164 &&
                (authEnabled ? (
                  <button type="button" onClick={startCheckout} className={orderButton}>
                    Place order
                  </button>
                ) : (
                  // Without sign-in there is nowhere to keep their details, so the bakery asks in the chat.
                  <a
                    href={whatsappHref({
                      items: lines.map(({ item, quantity }) => ({ name: item.name, price: item.amount ?? null, quantity })),
                      total,
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className={orderButton}
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Order on WhatsApp
                  </a>
                ))}
            </div>
          </>
        )}
      </SidePanel>
    </>
  );
}
