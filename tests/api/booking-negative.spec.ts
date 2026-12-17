import { test, expect } from '../../src/fixtures';
import { buildBooking } from '../../src/data/bookingFactory';

test.describe('Booking: authorisation', () => {
  test('update without a token is forbidden and changes nothing', async ({ api, existingBooking }) => {
    const res = await api.partialUpdate(existingBooking.id, { firstname: 'Hacker' }, null);

    expect(res.status()).toBe(403);
    expect((await (await api.get(existingBooking.id)).json()).firstname).toBe(existingBooking.booking.firstname);
  });

  test('update with an invalid token is forbidden', async ({ api, existingBooking }) => {
    const res = await api.partialUpdate(existingBooking.id, { firstname: 'Hacker' }, { token: 'invalid123' });
    expect(res.status()).toBe(403);
  });

  test('delete without a token is forbidden and the booking still exists', async ({ api, existingBooking }) => {
    const res = await api.delete(existingBooking.id, null);
    expect(res.status()).toBe(403);
    expect((await api.get(existingBooking.id)).status()).toBe(200);
  });

  test('delete with wrong Basic auth is forbidden', async ({ api, existingBooking }) => {
    const res = await api.delete(existingBooking.id, { basic: { username: 'admin', password: 'nope' } });
    expect(res.status()).toBe(403);
  });
});

test.describe('Booking: invalid data', () => {
  test('booking that does not exist returns 404', async ({ api }) => {
    expect((await api.get(99_999_999)).status()).toBe(404);
  });

  test('deleting a booking that does not exist does not succeed', async ({ api, token }) => {
    const res = await api.delete(99_999_999, { token });
    expect(res.ok()).toBe(false);
  });

  test('create with missing required fields returns 400', async ({ api }) => {
    test.fail(true, 'BUG-002: missing fields cause 500 Internal Server Error');
    const res = await api.create({ firstname: 'Ana' });
    expect(res.status()).toBe(400);
  });

  test('create with missing required fields is not saved', async ({ api }) => {
    const res = await api.create({ firstname: 'Ana' });
    expect(res.ok()).toBe(false);
  });

  test('create with checkout before checkin is rejected', async ({ api, token }) => {
    test.fail(true, 'BUG-003: API accepts checkout date before checkin date');
    const res = await api.create(buildBooking({ bookingdates: { checkin: '2030-05-10', checkout: '2030-05-01' } }));
    if (res.ok()) await api.delete((await res.json()).bookingid, { token });
    expect(res.status()).toBe(400);
  });

  test('create with a negative price is rejected', async ({ api, token }) => {
    test.fail(true, 'BUG-004: API accepts a negative total price');
    const res = await api.create(buildBooking({ totalprice: -100 }));
    if (res.ok()) await api.delete((await res.json()).bookingid, { token });
    expect(res.status()).toBe(400);
  });

  test('create with a wrong data type (price as text) is rejected', async ({ api, token }) => {
    test.fail(true, 'BUG-006: text price is accepted and silently saved as null');
    const res = await api.create({ ...buildBooking(), totalprice: 'one hundred' });
    if (res.ok()) await api.delete((await res.json()).bookingid, { token });
    expect(res.status()).toBe(400);
  });
});

test.describe('Booking: status codes', () => {
  test('DELETE returns 200/204 as REST expects', async ({ api, token }) => {
    test.fail(true, 'BUG-005: DELETE returns 201 Created');
    const { bookingid } = await (await api.create(buildBooking())).json();
    const res = await api.delete(bookingid, { token });
    expect([200, 204]).toContain(res.status());
  });
});
