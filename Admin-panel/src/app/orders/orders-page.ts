import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Api } from '../core/api';

export type Order = {
  /** The order number. */
  id: number;
  status: 'new' | 'confirmed' | 'rejected';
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

const LABELS = { new: 'New', confirmed: 'Confirmed', rejected: 'Rejected' };

type Page = { orders: Order[]; hasMore: boolean };

/** Orders placed on the website, newest first. */
@Component({
  selector: 'app-orders-page',
  imports: [DatePipe],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.css',
})
export class OrdersPage {
  private readonly api = inject(Api);
  protected readonly orders = signal<Order[] | null>(null);
  protected readonly hasMore = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  /** Shown on the order that couldn't be saved. */
  protected readonly failed = signal<{ id: number; message: string } | null>(null);
  protected readonly labels = LABELS;

  constructor() {
    void this.load();
  }

  /** Starts again from the newest, or adds the page after the orders already showing. */
  protected async load(more = false) {
    const shown = more ? (this.orders() ?? []) : [];
    const last = shown.at(-1);
    this.busy.set(true);
    this.error.set(null);
    this.failed.set(null);
    try {
      const page = await this.api.request<Page>(
        'GET',
        last ? `/orders?before=${last.id}` : '/orders',
      );
      this.orders.set([...shown, ...page.orders]);
      this.hasMore.set(page.hasMore);
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }

  protected async decide({ id, name }: Order, status: 'confirmed' | 'rejected') {
    // Rejecting can't be undone.
    if (status === 'rejected' && !confirm(`Reject order #${id} from ${name}?`)) return;
    this.busy.set(true);
    this.failed.set(null);
    try {
      const { order } = await this.api.request<{ order: Order }>('PATCH', `/orders/${id}`, {
        status,
      });
      this.orders.update((orders) => orders!.map((old) => (old.id === id ? order : old)));
    } catch (error) {
      this.failed.set({ id, message: (error as Error).message });
    } finally {
      this.busy.set(false);
    }
  }

  /** Opens a chat with the customer, with the shop's answer already written. */
  protected whatsapp({ id, name, phone, status, total }: Order) {
    const answer =
      status === 'confirmed'
        ? `Your order #${id} (${this.rupees(total)}) is confirmed. Thank you!`
        : `Sorry, we can't take your order #${id} this time.`;
    const text = `Hi ${name}, this is The Wonder Bakery. ${answer}`;
    return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
  }

  protected rupees(amount: number) {
    return `₹${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
  }

  protected needsPrice(order: Order) {
    return order.items.some(({ price }) => price === null);
  }
}
