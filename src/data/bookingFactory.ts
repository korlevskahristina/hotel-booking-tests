import { randomStay } from '../utils/dates';

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

/** Builds a valid booking; pass only the fields a test cares about. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const { checkin, checkout } = randomStay(3);
  return {
    firstname: 'Ana',
    lastname: `Tester${Math.floor(Math.random() * 1e6)}`,
    totalprice: 240,
    depositpaid: true,
    bookingdates: { checkin, checkout },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
