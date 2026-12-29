/** An error whose message is safe to show to the person using the site. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}
