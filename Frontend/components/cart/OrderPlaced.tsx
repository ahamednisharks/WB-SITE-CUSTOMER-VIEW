import Link from "next/link";
import { quietButton } from "@/components/account/form";
import { WhatsAppIcon } from "@/components/ui/icons";
import type { Order } from "@/lib/orders";
import { formatPrice } from "@/lib/price";

/** Shown once the bakery has the order. WhatsApp opens by itself, but some browsers block that, so the button stays. */
export function OrderPlaced({
  order,
  shownTotal,
  whatsappHref,
  onClose,
}: {
  order: Order;
  /** The total in the cart when they pressed the button. */
  shownTotal: number;
  whatsappHref: string;
  onClose: () => void;
}) {
  return (
    <div role="status" className="flex min-h-0 flex-col items-center overflow-y-auto px-6 pb-8 pt-2 text-center">
      <p className="font-display text-xl">Thank you, {order.name}!</p>
      <p className="mt-1 text-sm text-ink-dim">The bakery has your order. Send it on WhatsApp too, so we can chat about delivery.</p>
      <p className="mt-5 text-xs text-ink-dim">Total</p>
      <p className="font-display text-3xl leading-tight">{formatPrice(order.total)}</p>
      {order.total !== shownTotal && (
        <p className="mt-2 text-sm text-clay">
          Our prices changed since this page was made, so this is different from the {formatPrice(shownTotal)} in your cart.
        </p>
      )}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        className="btn-sun mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-semibold"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Open WhatsApp
      </a>
      <div className="mt-4 flex gap-2">
        <Link href="/profile/orders" onClick={onClose} className={quietButton}>
          See my orders
        </Link>
        <button type="button" onClick={onClose} className={quietButton}>
          Close
        </button>
      </div>
    </div>
  );
}
