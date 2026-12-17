# Hotel Booking Tests: API + E2E

[![Tests](https://github.com/korlevskahristina/hotel-booking-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/korlevskahristina/hotel-booking-tests/actions/workflows/tests.yml)

API and end-to-end tests for a hotel booking system:

- **API:** [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a booking REST API with token and Basic auth.
- **Website:** [Shady Meadows B&B](https://automationintesting.online), a hotel website where guests pick dates and book a room.

**41 tests** (23 API + 18 E2E) · Playwright · TypeScript · Page Object Model · GitHub Actions

## What is tested

**API**

| Area | Scenarios |
|------|-----------|
| Auth | health check, token for valid credentials, no token for bad credentials |
| CRUD | create, get by id, list and filter by name, update (PUT), partial update (PATCH), Basic auth, delete |
| Authorisation | update/delete without token, with invalid token, with wrong Basic auth (and the data must stay unchanged) |
| Invalid data | booking not found, missing fields, checkout before checkin, negative price, wrong data types |

**Website (E2E)**

| Area | Scenarios |
|------|-----------|
| Rooms | every room from the API shown with the same price, availability search passes dates on |
| Booking journey | search dates → choose room → **price summary check** (nights × price + fees) → guest details → confirmation → dates blocked (checked via API) |
| Double booking | the same dates cannot be booked twice |
| Form validation | empty form, boundary values for name and phone length, invalid email, shortest valid input, cancel |
| Admin | login/logout, wrong password, admin pages need login |

## Bugs found

The tests found **8 bugs**: 6 in the API and 2 on the website. Full reports with steps, expected/actual and impact are in
[BUGS.md](BUGS.md). Each has a `test.fail()` test.

| ID | Bug | Severity |
|----|-----|----------|
| BUG-001 | Wrong credentials return `200 OK` | Medium |
| BUG-002 | Missing fields cause `500` instead of `400` | Medium |
| BUG-003 | Checkout before checkin is accepted | High |
| BUG-004 | Negative price is accepted | High |
| BUG-005 | `DELETE` returns `201 Created` | Low |
| BUG-006 | Text price silently saved as `null` | Medium |
| BUG-007 | "Logout" shown before login | Low |
| BUG-008 | Booking taken dates crashes the page | High |

## How it's built

```
src/
  api/          BookingClient (token + Basic auth) and JSON schemas
  pages/        HomePage, ReservationPage, AdminPage
  data/         test-data builders (buildBooking, buildGuest)
  utils/        environment variables, random future dates
tests/
  api/          API tests
  e2e/          website tests
```

- **Test data builders:** `buildBooking({ totalprice: -100 })`: each test states only what matters to it.
- **Cleanup:** the `existingBooking` fixture creates a booking before a test and deletes it afterwards, even if the test fails.
- **Random future dates:** parallel runs (and other people using the shared demo site) don't clash.
- **API + UI together:** the E2E booking test checks in the back end that the dates are really blocked.

## Run it

Needs Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm test              # API + E2E
npm run test:api
npm run test:e2e
npm run report
```

## CI

[GitHub Actions](.github/workflows/tests.yml) runs on every push, pull request and every night: install → type check →
API tests → E2E tests (E2E runs even if API fails). Separate HTML reports for API and E2E are uploaded, plus traces,
screenshots and videos of failed tests.
