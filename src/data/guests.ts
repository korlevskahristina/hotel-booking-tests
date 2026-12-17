import type { Guest } from '../pages/ReservationPage';

export function buildGuest(overrides: Partial<Guest> = {}): Guest {
  return {
    firstname: 'Ana',
    lastname: 'Tester',
    email: 'ana.tester@example.com',
    phone: '+38970123456',
    ...overrides,
  };
}
