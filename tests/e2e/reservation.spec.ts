import { test, expect } from './fixtures';
import { randomStay } from '../../src/utils/dates';
import { buildGuest } from '../../src/data/guests';

const CLEANING_FEE = 25;
const SERVICE_FEE = 15;

test.describe('Reservation', () => {
  test('book a room end to end @smoke', async ({ page, home, reservation, rooms, request }) => {
    const room = rooms[0];
    const { checkin, checkout, nights } = randomStay(2);

    await test.step('search dates and choose a room', async () => {
      await home.goto();
      await home.searchAvailability(checkin, checkout);
      await home.bookNowLink(room.type).first().click();
      await expect(page).toHaveURL(new RegExp(`/reservation/${room.roomid}\\?checkin=${checkin}&checkout=${checkout}`));
      await expect(reservation.roomTitle).toContainText(room.type);
    });

    await test.step('price summary is calculated correctly', async () => {
      const summary = await reservation.summary();
      expect(summary[`£${room.roomPrice} x ${nights} nights`]).toBe(room.roomPrice * nights);
      expect(summary['Cleaning fee']).toBe(CLEANING_FEE);
      expect(summary['Service fee']).toBe(SERVICE_FEE);
      expect(summary['Total']).toBe(room.roomPrice * nights + CLEANING_FEE + SERVICE_FEE);
    });

    await test.step('enter guest details and reserve', async () => {
      await reservation.reserve(buildGuest());
    });

    await test.step('confirmation shows the booked dates', async () => {
      await expect(reservation.confirmation).toBeVisible();
      await expect(reservation.confirmation).toContainText(`${checkin} - ${checkout}`);
    });

    await test.step('the dates are now blocked in the system (checked via API)', async () => {
      const report = await (await request.get(`/api/report/room/${room.roomid}`)).json();
      expect(report.report).toContainEqual(expect.objectContaining({ start: checkin, end: checkout }));
    });
  });

  test.describe('double booking', () => {
    /** Books a room, then tries to book the same room and dates again. */
    async function bookTwice({ reservation, rooms }: { reservation: import('../../src/pages/ReservationPage').ReservationPage; rooms: { roomid: number }[] }) {
      const room = rooms[1] ?? rooms[0];
      const { checkin, checkout } = randomStay(2);
      await reservation.goto(room.roomid, checkin, checkout);
      await reservation.reserve(buildGuest());
      await expect(reservation.confirmation).toBeVisible();

      await reservation.goto(room.roomid, checkin, checkout);
      await reservation.reserve(buildGuest({ firstname: 'Second', lastname: 'Guest' }));
    }

    test('the same dates cannot be booked twice', async ({ reservation, rooms }) => {
      await bookTwice({ reservation, rooms });
      await expect(reservation.confirmation).toBeHidden();
    });

    test('a clear error is shown when the dates are already booked', async ({ page, reservation, rooms }) => {
      test.fail(true, 'BUG-008: booking taken dates crashes the page ("This page couldn\'t load")');
      await bookTwice({ reservation, rooms });
      await expect(page.getByText("This page couldn't load")).toBeHidden({ timeout: 3_000 });
      await expect(reservation.errors.first()).toBeVisible({ timeout: 3_000 });
    });
  });

  test('empty form shows all required-field errors', async ({ reservation, rooms }) => {
    const { checkin, checkout } = randomStay();
    await reservation.goto(rooms[0].roomid, checkin, checkout);

    await reservation.reserve({});

    // The server returns the messages in random order, so check each one on its own.
    for (const message of ['Firstname should not be blank', 'Lastname should not be blank', 'must not be empty']) {
      await expect(reservation.errorBox).toContainText(message);
    }
    await expect(reservation.confirmation).toBeHidden();
  });

  // Boundary values for field lengths (limits come from the site's own error messages).
  const invalid = [
    { case: 'first name too short (2 chars)', guest: { firstname: 'An' }, error: 'size must be between 3 and 18' },
    { case: 'first name too long (19 chars)', guest: { firstname: 'A'.repeat(19) }, error: 'size must be between 3 and 18' },
    { case: 'last name too long (31 chars)', guest: { lastname: 'B'.repeat(31) }, error: 'size must be between 3 and 30' },
    { case: 'phone too short (10 digits)', guest: { phone: '0123456789' }, error: 'size must be between 11 and 21' },
    { case: 'invalid email', guest: { email: 'not-an-email' }, error: 'must be a well-formed email address' },
  ];
  for (const row of invalid) {
    test(`validation: ${row.case}`, async ({ reservation, rooms }) => {
      const { checkin, checkout } = randomStay();
      await reservation.goto(rooms[0].roomid, checkin, checkout);

      await reservation.reserve(buildGuest(row.guest));

      await expect(reservation.errorBox).toContainText(row.error);
      await expect(reservation.confirmation).toBeHidden();
    });
  }

  test('boundary: shortest valid name and phone are accepted', async ({ reservation, rooms }) => {
    const { checkin, checkout } = randomStay();
    await reservation.goto(rooms[0].roomid, checkin, checkout);

    await reservation.reserve(buildGuest({ firstname: 'Ana', lastname: 'Lee', phone: '01234567890' }));

    await expect(reservation.confirmation).toBeVisible();
  });

  test('cancel closes the guest form without booking', async ({ reservation, rooms }) => {
    const { checkin, checkout } = randomStay();
    await reservation.goto(rooms[0].roomid, checkin, checkout);
    await reservation.startReservationButton.click();
    await expect(reservation.firstname).toBeVisible();

    await reservation.cancelButton.click();

    await expect(reservation.firstname).toBeHidden();
    await expect(reservation.startReservationButton).toBeVisible();
  });
});
