import { Component, inject } from '@angular/core';
import { Auth } from './core/auth';
import { Shell } from './layout/shell';
import { SignIn } from './layout/sign-in';

/** Shows the panel to admins, and the sign-in screen to everyone else. */
@Component({
  selector: 'app-root',
  imports: [Shell, SignIn],
  template: `
    @let state = auth.state();
    @if (state.status === 'admin') {
      <app-shell [username]="state.username" />
    } @else {
      <app-sign-in [state]="state" />
    }
  `,
})
export class App {
  protected readonly auth = inject(Auth);
}
