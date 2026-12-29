import { Component, computed, inject, signal } from '@angular/core';
import { photoUrl } from '../core/api';
import { Icon } from '../shared/icon';
import { CategoryDialog } from './category-dialog';
import { ItemDialog } from './item-dialog';
import { Category, Item, Menu, moved } from './menu';

type Open =
  | { kind: 'item'; item: Item | null; categoryId: string }
  | { kind: 'category'; category: Category | null };

type Filter = 'all' | 'hidden' | 'favourite' | 'no-photo';
const FILTERS: { key: Filter; label: string; test: (item: Item) => boolean }[] = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'hidden', label: 'Hidden', test: (item) => !item.isAvailable },
  { key: 'favourite', label: 'Favourites', test: (item) => item.isFavourite },
  { key: 'no-photo', label: 'No photo', test: (item) => !item.image },
];

@Component({
  selector: 'app-items-page',
  imports: [CategoryDialog, Icon, ItemDialog],
  templateUrl: './items-page.html',
  styleUrl: './items-page.css',
})
export class ItemsPage {
  protected readonly menu = inject(Menu);
  protected readonly photoUrl = photoUrl;
  protected readonly search = signal('');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly open = signal<Open | null>(null);

  protected readonly filter = signal<Filter>('all');
  /** The category tab, or null for all of them. */
  protected readonly selected = signal<string | null>(null);
  protected readonly arranging = signal(false);
  /** Items being saved by their switch or star. */
  protected readonly saving = signal<ReadonlySet<string>>(new Set());
  /** Photos that failed to load. */
  protected readonly broken = signal<ReadonlySet<string>>(new Set());
  protected readonly toast = signal('');
  private toastTimer?: ReturnType<typeof setTimeout>;

  protected readonly filters = computed(() => {
    const items = (this.menu.categories() ?? []).flatMap((category) => category.items);
    return FILTERS.map(({ key, label, test }) => ({
      key,
      label,
      count: items.filter(test).length,
    }));
  });

  /** Some items are left out by the search or a filter. */
  protected readonly narrowed = computed(
    () => this.search().trim() !== '' || this.filter() !== 'all',
  );

  protected readonly shown = computed(() => {
    const selected = this.selected();
    const categories = (this.menu.categories() ?? []).filter(
      ({ id }) => !selected || id === selected,
    );
    if (!this.narrowed()) return categories;
    const query = this.search().trim().toLowerCase();
    const { test } = FILTERS.find(({ key }) => key === this.filter())!;
    return categories
      .map((category) => ({
        ...category,
        items: category.items.filter(
          (item) => test(item) && item.name.toLowerCase().includes(query),
        ),
      }))
      .filter((category) => category.items.length);
  });

  constructor() {
    this.refresh();
  }

  protected refresh() {
    void this.run(() => this.menu.load());
  }

  protected addItem() {
    const categoryId = this.selected() ?? this.menu.categories()![0].id;
    this.open.set({ kind: 'item', item: null, categoryId });
  }

  /** The whole category, where `shown` may hold only some of its items. */
  protected original(id: string) {
    return this.menu.categories()!.find((category) => category.id === id)!;
  }

  protected clearFilters() {
    this.search.set('');
    this.filter.set('all');
    this.selected.set(null);
  }

  /** Moving an item only makes sense when all its neighbours are showing. */
  protected toggleArranging() {
    this.arranging.update((on) => !on);
    if (this.arranging()) {
      this.search.set('');
      this.filter.set('all');
    }
  }

  protected markBroken(image: string) {
    this.broken.update((images) => new Set(images).add(image));
  }

  protected notify(message: string) {
    clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 3500);
  }

  protected toggleItem(item: Item) {
    const isAvailable = !item.isAvailable;
    void this.quickSave(
      item,
      { isAvailable },
      isAvailable ? `${item.name} is on the website` : `${item.name} is hidden`,
    );
  }

  protected toggleFavourite(item: Item) {
    const isFavourite = !item.isFavourite;
    void this.quickSave(
      item,
      { isFavourite },
      isFavourite ? `${item.name} added to favourites` : `${item.name} removed from favourites`,
    );
  }

  private async quickSave(item: Item, changes: Partial<Item>, message: string) {
    this.saving.update((ids) => new Set(ids).add(item.id));
    this.error.set(null);
    try {
      await this.menu.updateItem(item.id, changes);
      this.notify(message);
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.saving.update((ids) => new Set([...ids].filter((id) => id !== item.id)));
    }
  }

  protected moveItem(category: Category, item: Item, step: -1 | 1) {
    const ids = moved(
      category.items.map(({ id }) => id),
      item.id,
      step,
    );
    void this.run(() => this.menu.orderItems(category.id, ids));
  }

  protected moveCategory(category: Category, step: -1 | 1) {
    const ids = moved(
      (this.menu.categories() ?? []).map(({ id }) => id),
      category.id,
      step,
    );
    void this.run(() => this.menu.orderCategories(ids));
  }

  protected price(item: Item) {
    if (item.price === null) return 'Ask for price';
    const amount = Number.isInteger(item.price) ? item.price : item.price.toFixed(2);
    return `₹${amount}${item.unit ? `/${item.unit}` : ''}`;
  }

  private async run(action: () => Promise<void>) {
    this.busy.set(true);
    this.error.set(null);
    try {
      await action();
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
}
