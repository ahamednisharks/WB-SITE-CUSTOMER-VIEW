import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { photoUrl } from '../core/api';
import { Icon } from '../shared/icon';
import { Category, changedFields, Item, ItemFields, Menu } from './menu';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

/** Adds an item, or edits the one passed in. Created when opened and destroyed when closed. */
@Component({
  selector: 'app-item-dialog',
  imports: [Icon, ReactiveFormsModule],
  template: `
    <dialog
      #dialog
      class="sheet"
      aria-labelledby="item-heading"
      (close)="closed.emit()"
      (cancel)="busy() && $event.preventDefault()"
    >
      <form [formGroup]="form" (ngSubmit)="save()">
        <header>
          <h2 id="item-heading">{{ item() ? 'Edit item' : 'Add item' }}</h2>
          <button
            type="button"
            class="icon-btn"
            aria-label="Close"
            [disabled]="busy()"
            (click)="dialog.close()"
          >
            <app-icon name="close" />
          </button>
        </header>
        <div class="sheet-body">
          <div
            class="photo"
            [class.over]="dragging()"
            (dragover)="$event.preventDefault(); dragging.set(true)"
            (dragleave)="dragging.set(false)"
            (drop)="drop($event)"
          >
            @if (preview(); as url) {
              <img [src]="url" alt="Item photo" (error)="preview.set(null)" />
            } @else {
              <app-icon name="photo" />
              <p>Drop a photo here, or choose one</p>
              <small class="dim">JPG, PNG, WebP or AVIF, up to 5 MB</small>
            }
            <div class="photo-actions">
              <label class="btn btn-small">
                {{ preview() ? 'Change photo' : 'Choose photo' }}
                <input
                  #file
                  type="file"
                  aria-label="Photo"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  (change)="setPhoto(file.files?.[0]); file.value = ''"
                />
              </label>
              @if (preview()) {
                <button type="button" class="btn btn-small" (click)="removePhoto()">
                  Remove photo
                </button>
              }
            </div>
          </div>

          <label class="field">
            <span>Name</span>
            <input formControlName="name" maxlength="80" autocomplete="off" />
          </label>

          <div class="pair">
            <label class="field">
              <span>Price (₹)</span>
              <input
                type="number"
                formControlName="price"
                min="0"
                max="100000"
                step="0.01"
                placeholder="Ask for price"
              />
            </label>
            <label class="field">
              <span>Sold per</span>
              <input
                formControlName="unit"
                maxlength="10"
                placeholder="e.g. pc, kg"
                autocomplete="off"
              />
            </label>
          </div>

          <label class="field">
            <span>Category</span>
            <select formControlName="categoryId">
              @for (category of categories(); track category.id) {
                <option [value]="category.id">{{ category.title }}</option>
              }
            </select>
          </label>

          <div class="settings">
            <label class="setting"
              ><span>Show on the website<small>Turn off when it is sold out</small></span
              ><input type="checkbox" role="switch" class="switch" formControlName="isAvailable"
            /></label>
            <label class="setting"
              ><span>Favourite<small>Also show under “A few favourites”</small></span
              ><input type="checkbox" role="switch" class="switch" formControlName="isFavourite"
            /></label>
          </div>

          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
        </div>
        <footer>
          <button type="button" class="btn" [disabled]="busy()" (click)="dialog.close()">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="busy()">
            {{ busy() ? 'Saving…' : 'Save' }}
          </button>
        </footer>
      </form>
    </dialog>
  `,
  styles: `
    .pair {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .photo {
      --icon: 2rem;
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 0.35rem;
      min-height: 13rem;
      padding: 1rem;
      border: 1.5px dashed var(--line-strong);
      border-radius: var(--radius);
      background: #f8f7f9;
      text-align: center;
    }
    .photo.over {
      border-color: var(--berry);
      background: var(--berry-soft);
    }
    .photo img {
      max-width: 100%;
      height: 12rem;
      border-radius: 10px;
      object-fit: contain;
      mix-blend-mode: multiply;
    }
    .photo-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.6rem;
    }
    /* Covered by its label, but still reachable by keyboard */
    .photo-actions label {
      position: relative;
    }
    .photo-actions input {
      position: absolute;
      inset: 0;
      width: 100%;
      opacity: 0;
      cursor: pointer;
    }
    .photo-actions label:focus-within {
      outline: 2px solid var(--berry);
      outline-offset: 2px;
    }
  `,
})
export class ItemDialog implements AfterViewInit {
  readonly item = input<Item | null>(null);
  readonly categoryId = input.required<string>();
  readonly categories = input.required<Category[]>();
  /** A message to show once it is saved. */
  readonly saved = output<string>();
  readonly closed = output<void>();

  private readonly menu = inject(Menu);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  /** What the photo box shows: the saved photo, or the file just chosen. */
  protected readonly preview = signal<string | null>(null);
  protected readonly dragging = signal(false);
  private image: string | null = null;
  private file: File | null = null;

  protected readonly form = inject(FormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    price: [null as number | null, [Validators.min(0), Validators.max(100_000)]],
    unit: [''],
    categoryId: [''],
    isAvailable: [true],
    isFavourite: [false],
  });

  ngAfterViewInit() {
    const item = this.item();
    this.form.patchValue(
      item ? { ...item, unit: item.unit ?? '' } : { categoryId: this.categoryId() },
    );
    this.image = item?.image ?? null;
    this.preview.set(this.image && photoUrl(this.image));
    this.dialog().nativeElement.showModal();
  }

  protected drop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    this.setPhoto(event.dataTransfer?.files[0]);
  }

  protected setPhoto(file: File | undefined) {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type))
      return this.error.set('Choose a JPG, PNG, WebP or AVIF photo.');
    if (file.size > MAX_PHOTO_BYTES)
      return this.error.set('That photo is over 5 MB. Please choose a smaller one.');
    this.error.set(null);
    this.setFile(file);
  }

  protected removePhoto() {
    this.image = null;
    this.setFile(null);
  }

  private setFile(file: File | null) {
    const old = this.preview();
    if (old?.startsWith('blob:')) URL.revokeObjectURL(old);
    this.file = file;
    this.preview.set(file && URL.createObjectURL(file));
  }

  protected async save() {
    const { name, price, unit, categoryId, isAvailable, isFavourite } = this.form.getRawValue();
    if (this.form.controls.name.invalid) return this.error.set('Enter a name.');
    if (this.form.controls.price.invalid)
      return this.error.set('Enter a price from 0 to 1,00,000, or leave it empty.');

    this.busy.set(true);
    this.error.set(null);
    try {
      if (this.file) {
        this.image = await this.menu.uploadPhoto(this.file);
        this.file = null; // a retry after a failed save won't upload it twice
      }
      const fields: ItemFields = {
        name: name!.trim(),
        price: price ?? null,
        unit: unit?.trim() || null,
        categoryId: categoryId!,
        image: this.image,
        isAvailable: isAvailable!,
        isFavourite: isFavourite!,
      };
      const item = this.item();
      if (item) {
        const { id, ...before } = item;
        await this.menu.updateItem(id, changedFields<ItemFields>(before, fields));
      } else {
        await this.menu.addItem(fields);
      }
      this.saved.emit(`${fields.name} saved`);
      this.dialog().nativeElement.close();
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
}
