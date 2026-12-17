import type { APIRequestContext } from '@playwright/test';
import type { Booking } from '../data/bookingFactory';

/** Client for the Restful Booker API. Write calls need a token (cookie) or Basic auth. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  createToken(username: string, password: string) {
    return this.request.post('/auth', { data: { username, password } });
  }

  ping() {
    return this.request.get('/ping');
  }

  list(filter: Record<string, string> = {}) {
    return this.request.get('/booking', { params: filter });
  }

  get(id: number | string) {
    return this.request.get(`/booking/${id}`);
  }

  create(booking: Partial<Booking> | Record<string, unknown>) {
    return this.request.post('/booking', { data: booking });
  }

  update(id: number, booking: Booking, auth: Auth) {
    return this.request.put(`/booking/${id}`, { data: booking, headers: authHeader(auth) });
  }

  partialUpdate(id: number, changes: Partial<Booking>, auth: Auth) {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: authHeader(auth) });
  }

  delete(id: number, auth: Auth) {
    return this.request.delete(`/booking/${id}`, { headers: authHeader(auth) });
  }
}

/** Either a token from /auth or username+password for Basic auth, or none. */
export type Auth = { token: string } | { basic: { username: string; password: string } } | null;

function authHeader(auth: Auth): Record<string, string> {
  if (!auth) return {};
  if ('token' in auth) return { Cookie: `token=${auth.token}` };
  const encoded = Buffer.from(`${auth.basic.username}:${auth.basic.password}`).toString('base64');
  return { Authorization: `Basic ${encoded}` };
}
