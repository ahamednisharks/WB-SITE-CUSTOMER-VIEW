import { Component, inject, input, signal } from '@angular/core';
import { Auth, AuthState } from '../core/auth';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-sign-in',
  imports: [Icon],
  template: `
    <div class="picture" aria-hidden="true">
      <img src="cake.webp" alt="" />
      <p>Fresh from the oven,<br />straight to the menu.</p>
    </div>

    <main>
      <div class="panel">
        <img class="logo" src="logo.webp" alt="The Wonder Bakery" width="72" height="72" />
        @let current = state();
        @switch (current.status) {
          @case ('loading') {
            <p class="dim" role="status">Checking your sign-in…</p>
          }
          @case ('signed-out') {
            <div>
              <h1>Welcome back</h1>
              <p class="dim">Sign in to manage the bakery.</p>
            </div>
            <form (submit)="signIn($event, username.value, password.value)">
              <label class="field">
                <span>Username</span>
                <input
                  #username
                  name="username"
                  autocomplete="username"
                  autocapitalize="none"
                  required
                />
              </label>
              <div class="field">
                <label for="password">Password</label>
                <div class="password">
                  <input
                    #password
                    id="password"
                    name="password"
                    [type]="showPassword() ? 'text' : 'password'"
                    autocomplete="current-password"
                    autocapitalize="none"
                    spellcheck="false"
                    required
                  />
                  <button
                    type="button"
                    class="icon-btn"
                    [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                    (click)="showPassword.set(!showPassword())"
                  >
                    <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" />
                  </button>
                </div>
              </div>
              @if (error()) {
                <p class="error" role="alert">{{ error() }}</p>
              }
              <button type="submit" class="btn btn-primary" [disabled]="busy()">
                {{ busy() ? 'Signing in…' : 'Sign in' }}
              </button>
            </form>
          }
          @case ('failed') {
            <p class="error" role="alert">{{ current.message }}</p>
            <button type="button" class="btn btn-primary" (click)="auth.check()">Try again</button>
            <button type="button" class="btn" (click)="auth.signOut()">Sign out</button>
          }
        }
      </div>
    </main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      min-height: 100dvh;
      background: var(--surface);
    }
    .picture {
      display: grid;
      align-content: center;
      justify-items: center;
      gap: 2.5rem;
      margin: 1rem;
      padding: 2rem;
      border-radius: 28px;
      background: radial-gradient(circle at 50% 42%, #a3245a 0%, #6a1840 42%, var(--wine) 100%);
      color: #fff;
    }
    .picture img {
      width: min(70%, 30rem);
      filter: drop-shadow(0 40px 40px rgb(20 0 12 / 0.45));
    }
    .picture p {
      font-size: clamp(1.4rem, 2.2vw, 2.1rem);
      font-weight: 600;
      line-height: 1.25;
      letter-spacing: -0.02em;
      text-align: center;
    }
    main {
      display: grid;
      place-items: center;
      padding: 2rem 1.5rem;
    }
    .panel,
    form {
      display: grid;
      gap: 1.25rem;
    }
    .panel {
      gap: 1.75rem;
      width: 100%;
      max-width: 24rem;
    }
    .logo {
      border-radius: 50%;
      object-fit: cover;
    }
    h1 {
      font-size: 2rem;
      line-height: 1.2;
    }
    .field label {
      font-size: 0.87rem;
      font-weight: 500;
    }
    .password {
      position: relative;
    }
    .password input {
      padding-right: 3.25rem;
    }
    /* Edge draws its own eye; ours replaces it */
    .password input::-ms-reveal {
      display: none;
    }
    .password button {
      position: absolute;
      top: 0.25rem;
      right: 0.25rem;
    }
    .btn {
      min-height: 3rem;
    }
    @media (max-width: 860px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
      .picture {
        display: none;
      }
    }
  `,
})
export class SignIn {
  readonly state = input.required<AuthState>();
  protected readonly auth = inject(Auth);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected async signIn(event: Event, username: string, password: string) {
    event.preventDefault();
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.auth.signIn(username.trim(), password);
    } catch (error) {
      this.error.set((error as Error).message);
    } finally {
      this.busy.set(false);
    }
  }
}
