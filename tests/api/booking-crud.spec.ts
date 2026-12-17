import { test, expect } from '../../src/fixtures';
import { expectSchema } from '../../src/utils/schema';
import { bookingSchema, createdBookingSchema, bookingIdListSchema } from '../../src/api/schemas';
import { buildBooking } from '../../src/data/bookingFactory';
import { env } from '../../src/utils/env';

test.describe('Booking CRUD', () => {
  test('create a booking @smoke', async ({ api, token }) => {
    const booking = buildBooking();

    const res = await api.create(booking);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expectSchema(body, createdBookingSchema);
    expect(body.booking).toEqual(booking);
    await api.delete(body.bookingid, { token });
  });

  test('retrieve a booking by id', async ({ api, existingBooking }) => {
    const res = await api.get(existingBooking.id);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expectSchema(body, bookingSchema);
    expect(body).toEqual(existingBooking.booking);
  });

  test('list bookings and filter by name', async ({ api, existingBooking }) => {
    const all = await api.list();
    expect(all.status()).toBe(200);
    expectSchema(await all.json(), bookingIdListSchema);

    const { firstname, lastname } = existingBooking.booking;
    const filtered = await (await api.list({ firstname, lastname })).json();
    expect(filtered.map((b: { bookingid: number }) => b.bookingid)).toContain(existingBooking.id);
  });

  test('update a booking (PUT) with a token', async ({ api, token, existingBooking }) => {
    const changed = { ...existingBooking.booking, totalprice: 999, additionalneeds: 'Late checkout' };

    const res = await api.update(existingBooking.id, changed, { token });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(changed);
    expect(await (await api.get(existingBooking.id)).json()).toEqual(changed); // really saved
  });

  test('partial update (PATCH) changes only the given fields', async ({ api, token, existingBooking }) => {
    const res = await api.partialUpdate(existingBooking.id, { firstname: 'Marija' }, { token });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...existingBooking.booking, firstname: 'Marija' });
  });

  test('update with Basic auth instead of a token', async ({ api, existingBooking }) => {
    const res = await api.partialUpdate(
      existingBooking.id,
      { depositpaid: false },
      { basic: { username: env.apiUser, password: env.apiPassword } },
    );
    expect(res.status()).toBe(200);
    expect((await res.json()).depositpaid).toBe(false);
  });

  test('delete a booking', async ({ api, token }) => {
    const { bookingid } = await (await api.create(buildBooking())).json();

    const res = await api.delete(bookingid, { token });

    expect(res.ok()).toBe(true);
    expect((await api.get(bookingid)).status()).toBe(404);
  });
});
