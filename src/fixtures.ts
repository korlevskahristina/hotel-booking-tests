import { test as base, expect } from '@playwright/test';
import { BookingClient } from './api/BookingClient';
import { buildBooking, type Booking } from './data/bookingFactory';
import { env } from './utils/env';

interface Fixtures {
  api: BookingClient;
  token: string;
  /** A booking created before the test and deleted after it (test data cleanup). */
  existingBooking: { id: number; booking: Booking };
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => use(new BookingClient(request)),

  token: async ({ api }, use) => {
    const res = await api.createToken(env.apiUser, env.apiPassword);
    const { token } = await res.json();
    expect(token, 'auth token').toBeTruthy();
    await use(token);
  },

  existingBooking: async ({ api, token }, use) => {
    const booking = buildBooking();
    const res = await api.create(booking);
    expect(res.status()).toBe(200);
    const { bookingid } = await res.json();
    await use({ id: bookingid, booking });
    await api.delete(bookingid, { token }); // cleanup, even if the test failed
  },
});

export { expect };
