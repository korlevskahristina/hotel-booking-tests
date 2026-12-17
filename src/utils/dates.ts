/** ISO date (yyyy-mm-dd) `days` from today. */
export function isoDate(daysFromToday: number): string {
  return new Date(Date.now() + daysFromToday * 86_400_000).toISOString().slice(0, 10);
}

/**
 * A random stay far in the future, so parallel test runs (and other people
 * using the shared demo site) don't book the same dates.
 */
export function randomStay(nights = 2) {
  const start = 200 + Math.floor(Math.random() * 1500);
  return { checkin: isoDate(start), checkout: isoDate(start + nights), nights };
}
