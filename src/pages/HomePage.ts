import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly heading: Locator;
  readonly checkin: Locator;
  readonly checkout: Locator;
  readonly checkAvailabilityButton: Locator;
  readonly roomCards: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: /Welcome to/ });
    this.checkin = page.locator('#booking input').nth(0);
    this.checkout = page.locator('#booking input').nth(1);
    this.checkAvailabilityButton = page.getByRole('button', { name: 'Check Availability' });
    this.roomCards = page.locator('#rooms .room-card');
  }

  async goto() {
    await this.page.goto('/');
  }

  /** Dates as yyyy-mm-dd; the date picker expects dd/mm/yyyy. */
  async searchAvailability(checkin: string, checkout: string) {
    const toUi = (iso: string) => iso.split('-').reverse().join('/');
    await this.checkin.fill(toUi(checkin));
    await this.page.keyboard.press('Escape');
    await this.checkout.fill(toUi(checkout));
    await this.page.keyboard.press('Escape');
    await this.checkAvailabilityButton.click();
  }

  roomCard(type: string): Locator {
    return this.roomCards.filter({ has: this.page.locator('.card-title', { hasText: new RegExp(`^${type}$`) }) });
  }

  bookNowLink(type: string): Locator {
    return this.roomCard(type).getByRole('link', { name: 'Book now' });
  }
}
