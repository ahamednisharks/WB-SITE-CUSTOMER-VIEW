import { Component, input } from '@angular/core';

const PATHS = {
  // Sections
  items: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  orders: 'M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3ZM9 8h6M9 12h6',
  offers: 'M3.5 12.5v-8a1 1 0 0 1 1-1h8L21 12l-8.5 8.5-9-8ZM8 8v.01',
  customers:
    'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.9c2 .8 3.2 2.6 3.5 5.1',
  settings:
    'M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  // Category pictures, named as the database names them
  cake: 'M3.5 21h17M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16.5c1.2 0 1.2 1 2.3 1s1.2-1 2.4-1 1.1 1 2.3 1 1.2-1 2.3-1 1.2 1 2.4 1 1.1-1 2.3-1M12 12V8M12 5v-.5',
  snack:
    'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-4 4 4 0 0 1-4-5ZM8.5 9v.01M8 14.5v.01M12.5 13v.01M15.5 16v.01M11.5 17.5v.01',
  cup: 'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8ZM17 9h1.5a2.5 2.5 0 0 1 0 5H17M9 2.5v2.5M13 2.5v2.5',
  'ice-cream':
    'M7 11l5 10.5L17 11M6.5 11h11a2 2 0 0 0 .3-3.9 5.9 5.9 0 0 0-11.6 0A2 2 0 0 0 6.5 11Z',
  wrap: 'M8 4c1-1 2.500-1 4 0s3 1 4 0l1.500 6L13.500 21h-3L6.500 10 8 4ZM6.500 10h11M8.300 15l7.700-5',
  // Actions
  eye: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  'eye-off':
    'M10.600 5.100A10.500 10.500 0 0 1 12 5c6.500 0 10 7 10 7a17 17 0 0 1-2.700 3.600M6.600 6.600A16.500 16.500 0 0 0 2 12s3.500 7 10 7a10 10 0 0 0 5.400-1.600M9.900 9.900a3 3 0 0 0 4.200 4.200M3 3l18 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.500 4.500',
  plus: 'M12 5v14M5 12h14',
  star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.800L12 3.500Z',
  edit: 'M4 20h4L19.500 8.500a2.100 2.100 0 0 0-3-3L5 17l-1 3ZM14.500 7.500l3 3',
  close: 'M6 6l12 12M18 6 6 18',
  left: 'M19 12H5M11 6l-6 6 6 6',
  right: 'M5 12h14M13 6l6 6-6 6',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  arrange: 'M7 20V4M3 8l4-4 4 4M17 4v16M13 16l4 4 4-4',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  'sign-out': 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9.500',
  photo: 'M4 5h16v14H4zM4 16l4.500-4.500L13 16l2.500-2.500L20 18M15.500 9.500v.01',
} as const;

export type IconName = keyof typeof PATHS;

/** Decorative: whatever it sits in must carry the text or aria-label. */
@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="path()" /></svg>`,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
    svg {
      width: var(--icon, 1.25rem);
      height: var(--icon, 1.25rem);
      fill: var(--icon-fill, none);
      stroke: currentColor;
      stroke-width: 1.7;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class Icon {
  /** A category's icon comes from the database as plain text. */
  readonly name = input.required<IconName | (string & {})>();
  protected path() {
    return PATHS[this.name() as IconName] ?? PATHS.items;
  }
}
