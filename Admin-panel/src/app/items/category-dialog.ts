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
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '../shared/icon';
import { Category, CategoryFields, changedFields, Menu } from './menu';

/** The pictures the website can draw beside a category. */
const ICONS = [
  { value: 'cake', label: 'Cake' },
  { value: 'snack', label: 'Snack' },
  { value: 'cup', label: 'Cup' },
  { value: 'ice-cream', label: 'Ice cream' },
  { value: 'wrap', label: 'Wrap' },
];

/** Adds a category, or edits the one passed in. Created when opened and destroyed when closed. */
@Component({
  selector: 'app-category-dialog',
  imports: [Icon, ReactiveFormsModule],
  template: `
    <dialog
      #dialog
      class="sheet"
      aria-labelledby="category-heading"
      (close)="closed.emit()"
      (cancel)="busy() && $event.preventDefault()"
    >
      <form [formGroup]="form" (ngSubmit)="save()">
        <header>
          <h2 id="category-heading">{{ category() ? 'Edit category' : 'Add category' }}</h2>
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
          <label class="field">
            <span>Title</span>
            <input formControlName="title" maxlength="60" autocomplete="off" />
          </label>
          <label class="field">
            <span>Description</span>
            <textarea formControlName="description" maxlength="200" rows="2"></textarea>
          </label>
          <label class="field">
            <span>Icon</span>
            <select formControlName="icon">
              @for (icon of icons; track icon.value) {
                <option [value]="icon.value">{{ icon.label }}</option>
              }
            </select>
          </label>
          <div class="settings">
            <label class="setting"
              ><span>Show on the website<small>Turn off to hide the whole category</small></span
              ><input type="checkbox" role="switch" class="switch" formControlName="isActive"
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
})
export class CategoryDialog implements AfterViewInit {
  readonly category = input<Category | null>(null);
  /** A message to show once it is saved. */
  readonly saved = output<string>();
  readonly closed = output<void>();

  private readonly menu = inject(Menu);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly icons = ICONS;
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    title: '',
    description: '',
    icon: 'cake',
    isActive: true,
  });

  ngAfterViewInit() {
    const category = this.category();
    if (category) this.form.patchValue(category);
    this.dialog().nativeElement.showModal();
  }

  protected async save() {
    const value = this.form.getRawValue();
    const fields: CategoryFields = {
      ...value,
      title: value.title.trim(),
      description: value.description.trim(),
    };
    if (!fields.title) return this.error.set('Enter a title.');
    if (!fields.description) return this.error.set('Enter a description.');

    this.busy.set(true);
    this.error.set(null);
    try {
      const category = this.category();
      if (category) {
        const { id, items, ...before } = category;
        await this.menu.updateCategory(id, changedFields<CategoryFields>(before, fields));
      } else {
        await this.menu.addCategory(fields);
      }
      this.saved.emit(`${fields.title} saved`);
      this.dialog().nativeElement.close();
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
}
