import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { env } from './env';
import { Session } from './session';

/** `message` can be shown as it is. `status` is 0 when the backend could not be reached. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Calls the backend's /api/admin endpoints as the signed-in admin. */
@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);
  private readonly session = inject(Session);

  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const token = this.session.token();
    try {
      return await firstValueFrom(
        this.http
          .request<T>(method, `${env.apiUrl}/api/admin${path}`, {
            body,
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
          .pipe(timeout(30_000)),
      );
    } catch (error) {
      const status = error instanceof HttpErrorResponse ? error.status : 0;
      const message = error instanceof HttpErrorResponse ? error.error?.error : undefined;
      // The sign-in has ended, so go back to the sign-in screen.
      if (status === 401 && token && this.session.token() === token) this.session.end();
      if (status === 413) throw new ApiError(status, 'That file is too large.');
      if (typeof message === 'string') throw new ApiError(status, message);
      throw new ApiError(
        status,
        'Could not reach the bakery server. Check that it is running and try again.',
      );
    }
  }
}

/** Photos uploaded here come from the backend; older ones are in the website's public folder. */
export function photoUrl(image: string): string {
  if (image.startsWith('/uploads/')) return env.apiUrl + image;
  return image.startsWith('/') ? env.siteUrl + image : image;
}
