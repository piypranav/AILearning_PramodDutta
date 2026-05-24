/**
 * TC003 — GET /booking/:id — GetBooking
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: Booking object (JSON or XML depending on Accept header)
 *   Accept header values: application/json (default) | application/xml
 *   Response fields: firstname, lastname, totalprice, depositpaid,
 *                    bookingdates.checkin, bookingdates.checkout, additionalneeds (optional)
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_BKGET_001_P through TC_BKGET_003_P
 *
 * NOTE: 404 for non-existent ID is NOT documented in the PDF.
 *       That case is in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { Booking } from '../models/booking.model';

test.describe('GET /booking/:id — GetBooking', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKGET_001_P | HTTP 200 | Get booking by valid ID — returns full booking object as JSON', async ({ bookingAPI, createdBookingId }) => {
    const response = await bookingAPI.getBooking(createdBookingId);

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;

    // Validate all documented response fields are present and correct types
    expect(typeof body.firstname).toBe('string');
    expect(typeof body.lastname).toBe('string');
    expect(typeof body.totalprice).toBe('number');
    expect(typeof body.depositpaid).toBe('boolean');
    expect(body.bookingdates).toBeDefined();
    expect(typeof body.bookingdates.checkin).toBe('string');
    expect(typeof body.bookingdates.checkout).toBe('string');
  });

  test('TC_BKGET_002_P | HTTP 200 | Accept: application/json header — response body is JSON', async ({ bookingAPI, createdBookingId }) => {
    const response = await bookingAPI.getBooking(createdBookingId, 'application/json');

    expect(response.status()).toBe(200);

    // Content-Type must be JSON
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');

    const body = (await response.json()) as Booking;
    expect(body.firstname).toBeDefined();
    expect(body.bookingdates).toBeDefined();
  });

  test('TC_BKGET_003_P | HTTP 200 | Accept: application/xml header — response body is XML', async ({ bookingAPI, createdBookingId }) => {
    // XML response is explicitly documented (see GetBooking XML Response example in PDF)
    const response = await bookingAPI.getBooking(createdBookingId, 'application/xml');

    expect(response.status()).toBe(200);

    const body = await response.text();
    // Documented XML response wraps data in <booking> element
    expect(body).toContain('<booking>');
    expect(body).toContain('<firstname>');
    expect(body).toContain('<lastname>');
    expect(body).toContain('<totalprice>');
    expect(body).toContain('<depositpaid>');
    expect(body).toContain('<bookingdates>');
    expect(body).toContain('<checkin>');
    expect(body).toContain('<checkout>');
  });

  test('TC_BKGET_004_P | HTTP 200 | Booking data matches what was created', async ({ bookingAPI, bookingAPI: api, createdBookingId, authToken }) => {
    const response = await bookingAPI.getBooking(createdBookingId);

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;

    // Values match the TestDataFactory.createBooking() payload used in the fixture
    expect(body.firstname).toBe('James');
    expect(body.lastname).toBe('Brown');
    expect(body.totalprice).toBe(111);
    expect(body.depositpaid).toBe(true);
    expect(body.bookingdates.checkin).toBe('2025-01-01');
    expect(body.bookingdates.checkout).toBe('2025-01-15');
    expect(body.additionalneeds).toBe('Breakfast');
  });

});
