'use strict';

/**
 * TC_007, TC_008, TC_016, TC_017, TC_024 — Create Booking
 * Endpoint : POST /booking
 * Source   : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author   : Piyush Pranav | Principal SDET
 *
 * Notes:
 *  - No auth required to create a booking.
 *  - Missing required fields (firstname, lastname, totalprice, depositpaid, bookingdates) → 500.
 *  - Invalid date format (non-ISO 8601) → 500.
 *  - totalprice must be an integer; passing a string → 500.
 */

const { test, expect } = require('@playwright/test');

// ─── Positive Tests ──────────────────────────────────────────────────────────

test.describe('Create Booking — Positive Tests', () => {

  // TC_007 | POST /booking with all fields including additionalneeds | Expected: 200 + bookingid
  test('TC_007 — Create a booking with all required fields', async ({ request }) => {
    const payload = {
      firstname: 'Sally',
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
      additionalneeds: 'Breakfast',
    };

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('bookingid');
    expect(typeof body.bookingid).toBe('number');
    expect(body).toHaveProperty('booking');

    const booking = body.booking;
    expect(booking.firstname).toBe('Sally');
    expect(booking.lastname).toBe('Brown');
    expect(booking.totalprice).toBe(111);
    expect(booking.depositpaid).toBe(true);
    expect(booking.bookingdates.checkin).toBe('2018-01-01');
    expect(booking.bookingdates.checkout).toBe('2019-01-01');
    expect(booking.additionalneeds).toBe('Breakfast');
  });

  // TC_008 | POST /booking without optional additionalneeds | Expected: 200 + bookingid
  test('TC_008 — Create booking without optional additionalneeds field', async ({ request }) => {
    const payload = {
      firstname: 'John',
      lastname: 'Doe',
      totalprice: 200,
      depositpaid: false,
      bookingdates: { checkin: '2023-05-01', checkout: '2023-05-10' },
    };

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('bookingid');
    expect(typeof body.bookingid).toBe('number');
    expect(body).toHaveProperty('booking');
  });

});

// ─── Negative Tests ───────────────────────────────────────────────────────────

test.describe('Create Booking — Negative Tests', () => {

  // TC_016 | POST /booking without firstname | Expected: 500 Internal Server Error
  test('TC_016 — Create booking with missing required firstname field', async ({ request }) => {
    const payload = {
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
    };

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(500);
  });

  // TC_017 | POST /booking with non-ISO date format | Expected: 500 Internal Server Error
  test('TC_017 — Create booking with invalid date format (non-ISO)', async ({ request }) => {
    const payload = {
      firstname: 'John',
      lastname: 'Doe',
      totalprice: 100,
      depositpaid: true,
      bookingdates: { checkin: '01-Jan-2023', checkout: '10-Jan-2023' },
    };

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(500);
  });

  // TC_024 | POST /booking with totalprice as string | Expected: 500 Internal Server Error
  test('TC_024 — Create booking with totalprice as a string instead of integer', async ({ request }) => {
    const payload = {
      firstname: 'John',
      lastname: 'Doe',
      totalprice: 'abc',
      depositpaid: true,
      bookingdates: { checkin: '2023-01-01', checkout: '2023-01-10' },
    };

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(500);
  });

});
