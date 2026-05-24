/**
 * TC006 — PATCH /booking/:id — PartialUpdateBooking
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: Full Booking object (even for partial input, the full booking is returned)
 *   Auth: Cookie token=<token> OR Authorization: Basic <base64> (both documented)
 *   All fields are optional in the request body (partial payload)
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_BKPAT_001_P through TC_BKPAT_005_P
 *
 * NOTE: Behaviour without auth is NOT documented in the PDF.
 *       That case is in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { Booking } from '../models/booking.model';

test.describe('PATCH /booking/:id — PartialUpdateBooking', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKPAT_001_P | HTTP 200 | Patch firstname and lastname with Cookie token — returns full booking', async ({ bookingAPI, createdBookingId, authToken }) => {
    // Documented example: partial payload { firstname, lastname }
    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { firstname: 'PatchedFirst', lastname: 'PatchedLast' },
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    // Documented: full booking object returned
    expect(body.firstname).toBe('PatchedFirst');
    expect(body.lastname).toBe('PatchedLast');
    // Non-patched fields must still be present
    expect(typeof body.totalprice).toBe('number');
    expect(typeof body.depositpaid).toBe('boolean');
    expect(body.bookingdates).toBeDefined();
    expect(typeof body.bookingdates.checkin).toBe('string');
    expect(typeof body.bookingdates.checkout).toBe('string');
  });

  test('TC_BKPAT_002_P | HTTP 200 | Patch firstname and lastname with Basic auth — returns full booking', async ({ bookingAPI, createdBookingId }) => {
    // Basic auth is documented as an alternative to Cookie token
    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { firstname: 'BasicFirst', lastname: 'BasicLast' },
      TestDataFactory.basicAuthHeader()
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.firstname).toBe('BasicFirst');
    expect(body.lastname).toBe('BasicLast');
  });

  test('TC_BKPAT_003_P | HTTP 200 | Patch only totalprice — other fields remain unchanged', async ({ bookingAPI, createdBookingId, authToken }) => {
    // Get original values first
    const originalRes = await bookingAPI.getBooking(createdBookingId);
    const original = (await originalRes.json()) as Booking;

    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { totalprice: 500 },
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.totalprice).toBe(500);
    // Other fields unchanged
    expect(body.firstname).toBe(original.firstname);
    expect(body.lastname).toBe(original.lastname);
    expect(body.depositpaid).toBe(original.depositpaid);
  });

  test('TC_BKPAT_004_P | HTTP 200 | Patch only additionalneeds', async ({ bookingAPI, createdBookingId, authToken }) => {
    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { additionalneeds: 'Dinner' },
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.additionalneeds).toBe('Dinner');
  });

  test('TC_BKPAT_005_P | HTTP 200 | Patch bookingdates only', async ({ bookingAPI, createdBookingId, authToken }) => {
    const newDates = { checkin: '2025-12-01', checkout: '2025-12-20' };

    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { bookingdates: newDates },
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.bookingdates.checkin).toBe(newDates.checkin);
    expect(body.bookingdates.checkout).toBe(newDates.checkout);
  });

});
