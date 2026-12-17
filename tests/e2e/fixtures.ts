import { test as base, expect } from '@playwright/test';
import { HomePage } from '../../src/pages/HomePage';
import { ReservationPage } from '../../src/pages/ReservationPage';
import { AdminPage } from '../../src/pages/AdminPage';

export interface Room {
  roomid: number;
  roomName: string;
  type: string;
  roomPrice: number;
}

export const test = base.extend<{
  home: HomePage;
  reservation: ReservationPage;
  admin: AdminPage;
  rooms: Room[];
}>({
  home: async ({ page }, use) => use(new HomePage(page)),
  reservation: async ({ page }, use) => use(new ReservationPage(page)),
  admin: async ({ page }, use) => use(new AdminPage(page)),
  /** The rooms as the site's own API reports them: the "source of truth" for UI checks. */
  rooms: async ({ request }, use) => {
    const res = await request.get('/api/room');
    expect(res.ok()).toBe(true);
    await use((await res.json()).rooms);
  },
});

export { expect };
