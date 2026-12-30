import { callApi, readableError } from "@/lib/auth";

/** An order as the bakery saved it, with the prices it will charge. */
export type Order = {
  /** The order number. */
  id: number;
  /** "new" until the bakery confirms or rejects it. */
  status: "new" | "confirmed" | "rejected";
  createdAt: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  landmark: string;
  /** Leaves out items without a price. */
  total: number;
  /** `price` is for one; null means "ask for price". */
  items: { name: string; price: number | null; quantity: number }[];
};

/** The customer's own orders, newest first. `before` is the last order number already shown. */
export async function listOrders(before?: number): Promise<{ orders: Order[]; hasMore: boolean }> {
  try {
    return await callApi("GET", before === undefined ? "/api/me/orders" : `/api/me/orders?before=${before}`);
  } catch (error) {
    throw readableError(error, "Could not load your orders. Check your connection and try again.");
  }
}

type OrderInput = { addressId: number; items: { id: string; quantity: number }[] };

/** The last order that didn't get an answer. It may have been saved, so sending it again must reuse its ID. */
let unanswered: { content: string; requestId: string } | null = null;

// Not crypto.randomUUID(), which is missing when the site is opened over plain http on a phone.
const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Saves the order at the bakery. Pressing the button again after a lost connection never orders twice. */
export async function placeOrder(input: OrderInput): Promise<Order> {
  const content = JSON.stringify(input);
  if (unanswered?.content !== content) unanswered = { content, requestId: randomId() };
  try {
    const { order } = await callApi<{ order: Order }>("POST", "/api/me/orders", { ...input, requestId: unanswered.requestId });
    unanswered = null;
    return order;
  } catch (error) {
    throw readableError(error, "Could not place your order. Check your connection and try again.");
  }
}
