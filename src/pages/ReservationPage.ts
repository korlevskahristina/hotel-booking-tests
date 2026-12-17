import type { Locator, Page } from '@playwright/test';

export interface Guest {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
}

export class ReservationPage {
  readonly roomTitle: Locator;
  readonly priceSummary: Locator;
  readonly startReservationButton: Locator;
  readonly firstname: Locator;
  readonly lastname: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly errors: Locator;
  readonly errorBox: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.roomTitle = page.locator('h1');
    this.priceSummary = page.locator('div').filter({ has: page.getByRole('heading', { name: 'Price Summary' }) }).last();
    this.startReservationButton = page.locator('#doReservation');
    this.firstname = page.getByPlaceholder('Firstname');
    this.lastname = page.getByPlaceholder('Lastname');
    this.email = page.getByPlaceholder('Email');
    this.phone = page.getByPlaceholder('Phone');
    this.submitButton = page.getByRole('button', { name: 'Reserve Now' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.errors = page.locator('.alert li');
    this.errorBox = page.locator('.alert');
    this.confirmation = page.locator('.card-body').filter({ has: page.getByRole('heading', { name: 'Booking Confirmed' }) });
  }

  async goto(roomId: number, checkin: string, checkout: string) {
    await this.page.goto(`/reservation/${roomId}?checkin=${checkin}&checkout=${checkout}`);
  }

  /** Reads the price summary lines, e.g. { "£100 x 2 nights": 200, "Cleaning fee": 25, ... }. */
  async summary(): Promise<Record<string, number>> {
    const rows = this.priceSummary.locator('.d-flex');
    const result: Record<string, number> = {};
    for (const row of await rows.all()) {
      const [label, amount] = await row.locator('span').allTextContents();
      result[label.trim()] = Number(amount.replace(/[^\d.]/g, ''));
    }
    return result;
  }

  async reserve(guest: Partial<Guest>) {
    await this.startReservationButton.click();
    if (guest.firstname !== undefined) await this.firstname.fill(guest.firstname);
    if (guest.lastname !== undefined) await this.lastname.fill(guest.lastname);
    if (guest.email !== undefined) await this.email.fill(guest.email);
    if (guest.phone !== undefined) await this.phone.fill(guest.phone);
    await this.submitButton.click();
  }
}
