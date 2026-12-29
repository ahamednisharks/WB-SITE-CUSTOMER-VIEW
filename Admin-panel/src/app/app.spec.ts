import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Auth, AuthState } from './core/auth';

describe('App', () => {
  async function render(state: AuthState) {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: Auth, useValue: { state: signal(state) } }],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the panel to an admin', async () => {
    const page = await render({ status: 'admin', username: 'owner' });
    expect(page.querySelector('nav')?.textContent).toContain('Items');
  });

  it('shows only the sign-in screen to anyone else', async () => {
    const page = await render({ status: 'signed-out' });
    expect(page.querySelector('nav')).toBeNull();
    expect(page.querySelector('input[type=password]')).not.toBeNull();
  });
});
