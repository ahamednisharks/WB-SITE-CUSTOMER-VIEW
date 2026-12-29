import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Api, ApiError } from './api';
import { Session } from './session';

export type AuthState =
  | { status: 'signed-out' }
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | { status: 'admin'; username: string };

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly api = inject(Api);
  private readonly session = inject(Session);
  private readonly checked = signal<AuthState>({ status: 'loading' });
  readonly state = computed<AuthState>(() =>
    this.session.token() ? this.checked() : { status: 'signed-out' },
  );

  constructor() {
    // At start-up with a saved token, and after signing in, here or in another tab.
    effect(() => {
      if (this.session.token()) untracked(() => void this.check());
    });
  }

  /** Asks the backend whether the saved sign-in is still good. */
  async check(): Promise<void> {
    this.checked.set({ status: 'loading' });
    try {
      const { username } = await this.api.request<{ username: string }>('GET', '/me');
      this.checked.set({ status: 'admin', username });
    } catch (error) {
      this.checked.set({ status: 'failed', message: (error as ApiError).message });
    }
  }

  async signIn(username: string, password: string): Promise<void> {
    const { token } = await this.api.request<{ token: string }>('POST', '/login', {
      username,
      password,
    });
    this.session.start(token);
  }

  async signOut(): Promise<void> {
    try {
      await this.api.request('POST', '/logout');
    } catch {
      // The backend is down. Forget the token here; it expires there by itself.
    }
    this.session.end();
  }
}
