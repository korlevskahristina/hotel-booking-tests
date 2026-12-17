const bookingProperties = {
  firstname: { type: 'string' },
  lastname: { type: 'string' },
  totalprice: { type: 'number' },
  depositpaid: { type: 'boolean' },
  bookingdates: {
    type: 'object',
    required: ['checkin', 'checkout'],
    properties: {
      checkin: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      checkout: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    },
  },
  additionalneeds: { type: 'string' },
} as const;

export const bookingSchema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  properties: bookingProperties,
} as const;

export const createdBookingSchema = {
  type: 'object',
  required: ['bookingid', 'booking'],
  properties: { bookingid: { type: 'integer' }, booking: bookingSchema },
} as const;

export const bookingIdListSchema = {
  type: 'array',
  items: { type: 'object', required: ['bookingid'], properties: { bookingid: { type: 'integer' } } },
} as const;
