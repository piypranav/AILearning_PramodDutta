'use strict';

/**
 * TC_003, TC_004, TC_005, TC_006, TC_015, TC_023 — Get Bookings
 * Endpoints : GET /booking  |  GET /booking/{id}
 * Source    : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author    : Piyush Pranav | Principal SDET
 *
 * Notes:
 *  - API resets to 10 pre-loaded records every ~10 minutes.
 *  - Filter by checkout date may return inconsistent results (known API bug).
 */

const { test, expect } = require('@playwright/test');

// ─── Positive Tests ──────────────────────────────────────────────────────────

test.describe('Get Bookings — Positive Tests', () => {

  // TC_003 | GET /booking | Expected: 200 + array of { bookingid }
  test('TC_003 — Retrieve all booking IDs', async ({ request }) => {
    const response = await request.get('/booking');

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);
    body.forEach((item) => {
      expect(item).toHaveProperty('bookingid');
      expect(typeof item.bookingid).toBe('number');
    });
  });

  // TC_004 | GET /booking?firstname=Jim&lastname=Brown | Expected: 200 + matching IDs
  test('TC_004 — Filter bookings by firstname and lastname', async ({ request }) => {
    const response = await request.get('/booking', {
      params: { firstname: 'Jim', lastname: 'Brown' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    // At least one result expected (pre-loaded seed data contains Jim Brown)
    expect(body.length).toBeGreaterThan(0);
    body.forEach((item) => expect(item).toHaveProperty('bookingid'));
  });

  // TC_005 | GET /booking?checkin=2018-01-01 | Expected: 200 + filtered IDs
  test('TC_005 — Filter bookings by checkin date', async ({ request }) => {
    const response = await request.get('/booking', {
      params: { checkin: '2018-01-01' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();
    body.forEach((item) => expect(item).toHaveProperty('bookingid'));
  });

  // TC_006 | GET /booking/{id} with valid ID | Expected: 200 + full booking object
  test('TC_006 — Retrieve a specific booking by valid ID', async ({ request }) => {
    // Step 1: Get a valid booking ID from the list
    const listResponse = await request.get('/booking');
    const bookings = await listResponse.json();
    expect(bookings.length).toBeGreaterThan(0);

    const bookingId = bookings[0].bookingid;

    // Step 2: Fetch the booking detail
    const response = await request.get(`/booking/${bookingId}`);

    expect(response.status()).toBe(200);

    const body = await response.json();
    // Verify all documented fields are present
    expect(body).toHaveProperty('firstname');
    expect(body).toHaveProperty('lastname');
    expect(body).toHaveProperty('totalprice');
    expect(body).toHaveProperty('depositpaid');
    expect(body).toHaveProperty('bookingdates');
    expect(body.bookingdates).toHaveProperty('checkin');
    expect(body.bookingdates).toHaveProperty('checkout');
    // additionalneeds is optional — no assertion
    expect(typeof body.firstname).toBe('string');
    expect(typeof body.lastname).toBe('string');
    expect(typeof body.totalprice).toBe('number');
    expect(typeof body.depositpaid).toBe('boolean');
  });

});

// ─── Negative Tests ───────────────────────────────────────────────────────────

test.describe('Get Bookings — Negative Tests', () => {

  // TC_015 | GET /booking/999999 (non-existent ID) | Expected: 404 Not Found
  test('TC_015 — Retrieve booking with a non-existent ID', async ({ request }) => {
    const response = await request.get('/booking/999999');

    expect(response.status()).toBe(404);
  });

  // TC_023 | GET /booking/abc (non-numeric ID) | Expected: 404 Not Found
  test('TC_023 — GET with non-numeric booking ID (string value)', async ({ request }) => {
    const response = await request.get('/booking/abc');

    expect(response.status()).toBe(404);
  });

});
