import { Injectable, signal } from '@angular/core';

const KEY = 'wonder-bakery-admin-token';

/** The sign-in token, kept in this browser so a reload doesn't sign the admin out. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly value = signal(localStorage.getItem(KEY));
  readonly token = this.value.asReadonly();

  constructor() {
    // Signing in or out in another tab.
    addEventListener('storage', (event) => {
      if (event.key === KEY || event.key === null) this.value.set(localStorage.getItem(KEY));
    });
  }

  start(token: string) {
    localStorage.setItem(KEY, token);
    this.value.set(token);
  }

  end() {
    localStorage.removeItem(KEY);
    this.value.set(null);
  }
}
