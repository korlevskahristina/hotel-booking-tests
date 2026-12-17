import { test, expect } from './fixtures';
import { randomStay } from '../../src/utils/dates';

test.describe('Rooms on the home page', () => {
  test.beforeEach(async ({ home }) => {
    await home.goto();
  });

  test('home page loads @smoke', async ({ page, home }) => {
    await expect(page).toHaveTitle(/.+/);
    await expect(home.heading).toBeVisible();
  });

  test('every room from the API is shown with the same price', async ({ home, rooms }) => {
    await expect(home.roomCards).toHaveCount(rooms.length);
    for (const room of rooms) {
      await expect(home.roomCard(room.type).first()).toContainText(`£${room.roomPrice}`);
    }
  });

  test('search availability passes the chosen dates to the booking link', async ({ home, rooms }) => {
    const { checkin, checkout } = randomStay(3);

    await home.searchAvailability(checkin, checkout);

    await expect(home.bookNowLink(rooms[0].type).first()).toHaveAttribute(
      'href',
      `/reservation/${rooms[0].roomid}?checkin=${checkin}&checkout=${checkout}`,
    );
  });
});
