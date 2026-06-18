'use strict';

/**
 * TC_009, TC_010, TC_011, TC_018, TC_019, TC_022 — Update Booking
 * Endpoints : PUT /booking/{id}  |  PATCH /booking/{id}
 * Source    : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author    : Piyush Pranav | Principal SDET
 *
 * Notes:
 *  - PUT and PATCH both require auth: Cookie (token=<value>) OR Basic Auth.
 *  - No auth or invalid token → 403 Forbidden.
 *  - Basic Auth header: Authorization: Basic YWRtaW46cGFzc3dvcmQxMjM=  (admin:password123)
 */

const { test, expect } = require('@playwright/test');
const { getAuthToken, createBooking } = require('./helpers/apiHelpers');

// ─── Positive Tests ──────────────────────────────────────────────────────────

test.describe('Update Booking — Positive Tests', () => {
  let bookingId;
  let authToken;

  test.beforeAll(async ({ request }) => {
    authToken = await getAuthToken(request);
    const booking = await createBooking(request);
    bookingId = booking.bookingid;
  });

  // TC_009 | PUT /booking/{id} with Cookie auth | Expected: 200 + updated object
  test('TC_009 — Full update of a booking using Cookie auth token', async ({ request }) => {
    const payload = {
      firstname: 'James',
      lastname: 'Brown',
      totalprice: 150,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Lunch',
    };

    const response = await request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: { Cookie: `token=${authToken}` },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.firstname).toBe('James');
    expect(body.lastname).toBe('Brown');
    expect(body.totalprice).toBe(150);
    expect(body.depositpaid).toBe(true);
    expect(body.bookingdates.checkin).toBe('2018-01-01');
    expect(body.bookingdates.checkout).toBe('2019-01-01');
    expect(body.additionalneeds).toBe('Lunch');
  });

  // TC_010 | PUT /booking/{id} with Basic Auth | Expected: 200 + updated object
  test('TC_010 — Full update of a booking using Basic Auth', async ({ request }) => {
    const payload = {
      firstname: 'Mark',
      lastname: 'Smith',
      totalprice: 300,
      depositpaid: false,
      bookingdates: { checkin: '2024-01-01', checkout: '2024-01-10' },
      additionalneeds: 'Dinner',
    };

    const response = await request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: { Authorization: 'Basic YWRtaW46cGFzc3dvcmQxMjM=' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.firstname).toBe('Mark');
    expect(body.lastname).toBe('Smith');
    expect(body.totalprice).toBe(300);
    expect(body.depositpaid).toBe(false);
    expect(body.additionalneeds).toBe('Dinner');
  });

  // TC_011 | PATCH /booking/{id} — partial update firstname & lastname | Expected: 200
  test('TC_011 — Partially update firstname and lastname only', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      data: { firstname: 'Updated', lastname: 'Name' },
      headers: { Cookie: `token=${authToken}` },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.firstname).toBe('Updated');
    expect(body.lastname).toBe('Name');
    // Other fields must still be present (unchanged)
    expect(body).toHaveProperty('totalprice');
    expect(body).toHaveProperty('depositpaid');
    expect(body).toHaveProperty('bookingdates');
  });

});

// ─── Negative Tests ───────────────────────────────────────────────────────────

test.describe('Update Booking — Negative Tests', () => {
  let bookingId;

  test.beforeAll(async ({ request }) => {
    const booking = await createBooking(request);
    bookingId = booking.bookingid;
  });

  // TC_018 | PUT /booking/{id} without any auth | Expected: 403 Forbidden
  test('TC_018 — Update booking without any auth token or Basic Auth', async ({ request }) => {
    const payload = {
      firstname: 'Hack',
      lastname: 'Attempt',
      totalprice: 0,
      depositpaid: false,
      bookingdates: { checkin: '2023-01-01', checkout: '2023-01-02' },
      additionalneeds: 'None',
    };

    const response = await request.put(`/booking/${bookingId}`, {
      data: payload,
    });

    expect(response.status()).toBe(403);
  });

  // TC_019 | PUT /booking/{id} with invalid token | Expected: 403 Forbidden
  test('TC_019 — Update booking with an expired/invalid token', async ({ request }) => {
    const payload = {
      firstname: 'James',
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Breakfast',
    };

    const response = await request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: { Cookie: 'token=invalidtoken123' },
    });

    expect(response.status()).toBe(403);
  });

  // TC_022 | PATCH /booking/{id} without auth | Expected: 403 Forbidden
  test('TC_022 — Partial update without auth token', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      data: { firstname: 'Unauthorized' },
    });

    expect(response.status()).toBe(403);
  });

});
