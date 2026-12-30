import { Component, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../core/auth';
import { env } from '../core/env';
import { Icon } from '../shared/icon';

/** A sidebar on wide screens; on phones, a top bar with the sections along the bottom. */
@Component({
  selector: 'app-shell',
  imports: [Icon, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <aside>
      <div class="brand">
        <img src="logo.webp" alt="" width="44" height="44" />
        <div>
          <strong>Wonder Bakery</strong>
          <small>Admin</small>
        </div>
      </div>

      <nav aria-label="Sections">
        <a routerLink="/items" routerLinkActive="active" ariaCurrentWhenActive="page">
          <app-icon name="items" /><span>Items</span>
        </a>
        <a routerLink="/orders" routerLinkActive="active" ariaCurrentWhenActive="page">
          <app-icon name="orders" /><span>Orders</span>
        </a>
        @for (section of upcoming; track section.label) {
          <span class="soon">
            <app-icon [name]="section.icon" /><span>{{ section.label }}</span
            ><small>Soon</small>
          </span>
        }
      </nav>

      <div class="foot">
        <a
          class="site"
          [href]="siteUrl"
          target="_blank"
          rel="noreferrer"
          aria-label="View website, opens in a new tab"
        >
          <app-icon name="external" /><span>View website</span>
        </a>
        <div class="account">
          <span class="avatar" aria-hidden="true">{{ username().charAt(0) }}</span>
          <span class="user">{{ username() }}</span>
          <button
            type="button"
            class="icon-btn"
            aria-label="Sign out"
            title="Sign out"
            (click)="auth.signOut()"
          >
            <app-icon name="sign-out" />
          </button>
        </div>
      </div>
    </aside>
    <main><router-outlet /></main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 16rem minmax(0, 1fr);
      min-height: 100dvh;
    }
    aside {
      position: sticky;
      top: 0;
      z-index: 5;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      height: 100dvh;
      padding: 1.5rem 1rem 1rem;
      border-right: 1px solid var(--line);
      background: var(--surface);
    }
    .brand,
    .account {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .brand {
      padding: 0 0.5rem;
    }
    .brand img {
      border-radius: 50%;
      object-fit: cover;
    }
    .brand strong,
    .brand small {
      display: block;
      line-height: 1.3;
    }
    strong {
      font-weight: 600;
    }
    small {
      color: var(--ink-dim);
      font-size: 0.8rem;
    }
    nav {
      display: grid;
      gap: 0.25rem;
    }
    nav > *,
    .site {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      min-height: 2.9rem;
      padding: 0 0.9rem;
      border-radius: 12px;
      color: var(--ink-dim);
      font-weight: 500;
      text-decoration: none;
    }
    nav a:hover,
    .site:hover {
      background: var(--bg);
      color: var(--ink);
    }
    nav a.active {
      background: var(--berry-soft);
      color: var(--berry-dark);
    }
    .soon small {
      margin-left: auto;
      font-weight: 400;
    }
    .foot {
      display: grid;
      gap: 0.75rem;
      margin-top: auto;
    }
    .account {
      padding: 0.75rem 0.25rem 0 0.75rem;
      border-top: 1px solid var(--line);
    }
    .avatar {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      background: var(--gold);
      font-weight: 600;
      text-transform: uppercase;
    }
    .user {
      flex: 1;
      overflow: hidden;
      font-weight: 500;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    main {
      min-width: 0;
      padding: 2rem clamp(1rem, 2.5vw, 2.5rem) 5rem;
    }
    @media (max-width: 860px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto 1fr;
      }
      aside {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        height: auto;
        padding: 0.6rem 1rem;
        border-right: 0;
        border-bottom: 1px solid var(--line);
      }
      .brand {
        padding: 0;
      }
      .foot {
        display: flex;
        align-items: center;
        gap: 0;
        margin: 0;
      }
      .account {
        padding: 0;
        border: 0;
      }
      .site {
        padding: 0 0.6rem;
      }
      .site span,
      .avatar,
      .user {
        display: none;
      }
      nav {
        position: fixed;
        inset: auto 0 0;
        grid-template-columns: repeat(5, 1fr);
        gap: 0;
        padding: 0.35rem 0.35rem calc(0.35rem + env(safe-area-inset-bottom));
        border-top: 1px solid var(--line);
        background: var(--surface);
      }
      nav > * {
        flex-direction: column;
        justify-content: center;
        gap: 0.15rem;
        min-height: 3.2rem;
        padding: 0;
        font-size: 0.73rem;
      }
      .soon {
        opacity: 0.6;
      }
      .soon small {
        display: none;
      }
      main {
        padding-top: 1.25rem;
        padding-bottom: 7rem;
      }
    }
  `,
})
export class Shell {
  readonly username = input.required<string>();
  protected readonly auth = inject(Auth);
  protected readonly siteUrl = env.siteUrl;
  protected readonly upcoming = [
    { label: 'Offers', icon: 'offers' },
    { label: 'Customers', icon: 'customers' },
    { label: 'Settings', icon: 'settings' },
  ];
}
