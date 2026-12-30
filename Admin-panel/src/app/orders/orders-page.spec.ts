import { TestBed } from '@angular/core/testing';
import { Api } from '../core/api';
import { Order, OrdersPage } from './orders-page';

const order = (id: number): Order => ({
  id,
  status: 'new',
  createdAt: '2026-12-30T10:00:00.000Z',
  name: 'Asha',
  phone: '9876543210',
  area: 'Bazaar',
  address: '12 Main Road',
  landmark: 'Near the clinic',
  total: 1300,
  items: [
    { name: 'Red Velvet', price: 650, quantity: 2 },
    { name: 'Custom Cake', price: null, quantity: 1 },
  ],
});

describe('OrdersPage', () => {
  async function render(
    request: (method: string, path: string, body?: unknown) => Promise<unknown>,
  ) {
    TestBed.configureTestingModule({
      imports: [OrdersPage],
      providers: [{ provide: Api, useValue: { request } }],
    });
    const fixture = TestBed.createComponent(OrdersPage);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  it('shows who ordered what, and adds older orders below', async () => {
    const paths: string[] = [];
    const { fixture, page } = await render(async (_method, path) => {
      paths.push(path);
      return paths.length === 1
        ? { orders: [order(8)], hasMore: true }
        : { orders: [order(7)], hasMore: false };
    });
    for (const text of ['Order #8', 'Asha', '9876543210', '12 Main Road', '₹1300', 'Ask for price'])
      expect(page.textContent).toContain(text);

    page.querySelector<HTMLButtonElement>('.more')!.click();
    await fixture.whenStable();
    expect(paths).toEqual(['/orders', '/orders?before=8']);
    expect([...page.querySelectorAll('h2')].map((h) => h.textContent)).toEqual([
      'Order #8',
      'Order #7',
    ]);
    expect(page.querySelector('.more')).toBeNull();
  });

  it('confirms an order, and rejects one only after asking', async () => {
    const sent: unknown[] = [];
    const { fixture, page } = await render(async (method, path, body) => {
      if (method === 'GET') return { orders: [order(8)], hasMore: false };
      sent.push([path, body]);
      return { order: { ...order(8), ...(body as object) } };
    });
    const click = async (button: string) => {
      page.querySelector<HTMLButtonElement>(button)!.click();
      await fixture.whenStable();
    };
    const status = () => page.querySelector('.status')?.textContent;
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false);

    expect(status()).toBe('New');
    await click('.confirm');
    expect(status()).toBe('Confirmed');
    expect(page.querySelector('.confirm')).toBeNull();
    expect(page.querySelector<HTMLAnchorElement>('.tell')!.href).toContain('wa.me/919876543210');

    await click('.reject');
    expect(status()).toBe('Confirmed');
    ask.mockReturnValue(true);
    await click('.reject');
    expect(status()).toBe('Rejected');
    expect(page.querySelector('.reject')).toBeNull();
    expect(sent).toEqual([
      ['/orders/8', { status: 'confirmed' }],
      ['/orders/8', { status: 'rejected' }],
    ]);
    ask.mockRestore();
  });

  it('says so when there are no orders or they cannot be read', async () => {
    const empty = await render(async () => ({ orders: [], hasMore: false }));
    expect(empty.page.textContent).toContain('No orders yet');
    TestBed.resetTestingModule();
    const failed = await render(async () => {
      throw new Error('Server is down');
    });
    expect(failed.page.querySelector('[role=alert]')?.textContent).toContain('Server is down');
    expect(failed.page.textContent).not.toContain('No orders yet');
  });
});
