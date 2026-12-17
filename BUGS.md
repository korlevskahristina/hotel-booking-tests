# Bugs found

Every bug has a test marked with `test.fail()`: the suite stays green while the
bug exists and turns red when it is fixed, so the test gets updated.

| ID | System | Title | Severity |
|----|--------|-------|----------|
| BUG-001 | API | `POST /auth` returns `200 OK` for wrong credentials | Medium |
| BUG-002 | API | Missing required fields cause `500` instead of `400` | Medium |
| BUG-003 | API | Checkout date before checkin date is accepted | High |
| BUG-004 | API | Negative total price is accepted | High |
| BUG-005 | API | `DELETE /booking/{id}` returns `201 Created` | Low |
| BUG-006 | API | Text price is accepted and saved as `null` | Medium |
| BUG-007 | Website | "Logout" is shown to visitors who are not logged in | Low |
| BUG-008 | Website | Booking dates that are already taken crashes the page | High |

API = Restful Booker (`restful-booker.herokuapp.com`).
Website = Shady Meadows B&B (`automationintesting.online`).
Both are practice systems, and some of these bugs are planted on purpose.

---

### BUG-001: `POST /auth` returns `200 OK` for wrong credentials
**Steps:** `POST /auth` with `{"username":"admin","password":"wrong"}`
**Expected:** `401 Unauthorized`. **Actual:** `200 OK` with `{"reason":"Bad credentials"}`.
**Impact:** clients that check the status code think the login worked.

### BUG-002: Missing required fields cause `500`
**Steps:** `POST /booking` with `{"firstname":"Ana"}`
**Expected:** `400 Bad Request` naming the missing fields. **Actual:** `500 Internal Server Error`.

### BUG-003: Checkout before checkin is accepted
**Steps:** `POST /booking` with `checkin: 2030-05-10`, `checkout: 2030-05-01`
**Expected:** `400`. **Actual:** `200`, booking saved with impossible dates.

### BUG-004: Negative total price is accepted
**Steps:** `POST /booking` with `"totalprice": -100`
**Expected:** `400`. **Actual:** `200`, booking saved with a negative price.

### BUG-005: DELETE returns `201 Created`
**Steps:** `DELETE /booking/{id}` with a valid token
**Expected:** `200 OK` or `204 No Content`. **Actual:** `201 Created`.

### BUG-006: Text price saved as `null`
**Steps:** `POST /booking` with `"totalprice": "one hundred"`
**Expected:** `400`. **Actual:** `200`, and the saved booking has `totalprice: null` (data silently lost).

### BUG-007: "Logout" shown before login
**Steps:** open `/admin` without logging in.
**Expected:** only the login form. **Actual:** a "Logout" button is shown in the top bar.

### BUG-008: Double booking crashes the page
**Steps**
1. Book room 2 for two nights on any free dates. Confirmation is shown.
2. Open the same room with the same dates again, click **Reserve Now**, fill in valid guest details, click **Reserve Now**.

**Expected:** a message that the dates are no longer available.
**Actual:** the whole page is replaced by "This page couldn't load". The booking is correctly
refused, but the guest gets no explanation.
