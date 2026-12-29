import { inject, Injectable, signal } from '@angular/core';
import { Api } from '../core/api';

export type Item = {
  id: string;
  categoryId: string;
  name: string;
  price: number | null;
  unit: string | null;
  image: string | null;
  isAvailable: boolean;
  isFavourite: boolean;
};

export type Category = {
  id: string;
  title: string;
  description: string;
  icon: string;
  isActive: boolean;
  items: Item[];
};

export type ItemFields = Omit<Item, 'id'>;
export type CategoryFields = Omit<Category, 'id' | 'items'>;

/** Only the fields that differ, so a save can't undo someone else's change to another field. */
export function changedFields<T extends object>(before: T, after: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(after).filter(([key, value]) => before[key as keyof T] !== value),
  ) as Partial<T>;
}

/** A copy of `ids` with one id moved up (-1) or down (1). */
export function moved(ids: string[], id: string, step: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** The menu as the backend has it. Every change is saved first, then the menu is read again. */
@Injectable({ providedIn: 'root' })
export class Menu {
  private readonly api = inject(Api);
  readonly categories = signal<Category[] | null>(null);

  private latest = 0;

  async load() {
    const request = ++this.latest;
    const { categories } = await this.api.request<{ categories: Category[] }>('GET', '/menu');
    // A slower, older answer must not replace a newer one.
    if (request === this.latest) this.categories.set(categories);
  }

  private async save(method: string, path: string, body: unknown) {
    await this.api.request(method, path, body);
    await this.load();
  }

  addItem(fields: ItemFields) {
    return this.save('POST', '/items', fields);
  }
  updateItem(id: string, changes: Partial<ItemFields>) {
    return this.save('PATCH', `/items/${encodeURIComponent(id)}`, changes);
  }
  orderItems(categoryId: string, ids: string[]) {
    return this.save('PUT', `/categories/${encodeURIComponent(categoryId)}/items/order`, { ids });
  }
  addCategory(fields: CategoryFields) {
    return this.save('POST', '/categories', fields);
  }
  updateCategory(id: string, changes: Partial<CategoryFields>) {
    return this.save('PATCH', `/categories/${encodeURIComponent(id)}`, changes);
  }
  orderCategories(ids: string[]) {
    return this.save('PUT', '/categories/order', { ids });
  }

  async uploadPhoto(file: File): Promise<string> {
    const { image } = await this.api.request<{ image: string }>('POST', '/images', file);
    return image;
  }
}
