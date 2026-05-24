/**
 * TC004 — POST /booking — CreateBooking
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: { bookingid: number, booking: Booking }
 *   Required fields: firstname, lastname, totalprice, depositpaid, bookingdates.checkin, bookingdates.checkout
 *   Optional fields: additionalneeds
 *   Content-Type: application/json | text/xml (documented)
 *   Accept: application/json | application/xml (documented)
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_BKCR_001_P through TC_BKCR_004_P
 *
 * NOTE: Behaviour for missing required fields (500? 400?) is NOT documented in the PDF.
 *       Those cases are in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { CreatedBookingResponse, Booking } from '../models/booking.model';

test.describe('POST /booking — CreateBooking', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKCR_001_P | HTTP 200 | Create booking with all fields including additionalneeds', async ({ bookingAPI, authToken }) => {
    const payload = TestDataFactory.createBooking();
    const response = await bookingAPI.createBooking(payload);

    expect(response.status()).toBe(200);

    const body = (await response.json()) as CreatedBookingResponse;

    // Documented response: bookingid + full booking object
    expect(typeof body.bookingid).toBe('number');
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking).toBeDefined();
    expect(body.booking.firstname).toBe(payload.firstname);
    expect(body.booking.lastname).toBe(payload.lastname);
    expect(body.booking.totalprice).toBe(payload.totalprice);
    expect(body.booking.depositpaid).toBe(payload.depositpaid);
    expect(body.booking.bookingdates.checkin).toBe(payload.bookingdates.checkin);
    expect(body.booking.bookingdates.checkout).toBe(payload.bookingdates.checkout);
    expect(body.booking.additionalneeds).toBe(payload.additionalneeds);

    // Cleanup
    await bookingAPI.deleteBooking(body.bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKCR_002_P | HTTP 200 | Create booking without optional additionalneeds field', async ({ bookingAPI, authToken }) => {
    // additionalneeds is documented as optional
    const payload = TestDataFactory.createBookingWithoutAdditionalNeeds();
    const response = await bookingAPI.createBooking(payload as Booking);

    expect(response.status()).toBe(200);

    const body = (await response.json()) as CreatedBookingResponse;

    expect(typeof body.bookingid).toBe('number');
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking.firstname).toBe(payload.firstname);
    expect(body.booking.lastname).toBe(payload.lastname);
    expect(body.booking.totalprice).toBe(payload.totalprice);
    expect(body.booking.depositpaid).toBe(payload.depositpaid);

    // Cleanup
    await bookingAPI.deleteBooking(body.bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKCR_003_P | HTTP 200 | Create booking with depositpaid = false', async ({ bookingAPI, authToken }) => {
    const payload = TestDataFactory.createBooking({ depositpaid: false });
    const response = await bookingAPI.createBooking(payload);

    expect(response.status()).toBe(200);

    const body = (await response.json()) as CreatedBookingResponse;
    expect(body.booking.depositpaid).toBe(false);

    // Cleanup
    await bookingAPI.deleteBooking(body.bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKCR_004_P | HTTP 200 | Response bookingid is a unique positive integer', async ({ bookingAPI, authToken }) => {
    const payload1 = TestDataFactory.createBooking({ firstname: 'First' });
    const payload2 = TestDataFactory.createBooking({ firstname: 'Second' });

    const res1 = await bookingAPI.createBooking(payload1);
    const res2 = await bookingAPI.createBooking(payload2);

    const body1 = (await res1.json()) as CreatedBookingResponse;
    const body2 = (await res2.json()) as CreatedBookingResponse;

    expect(body1.bookingid).toBeGreaterThan(0);
    expect(body2.bookingid).toBeGreaterThan(0);
    // Each booking gets a distinct ID
    expect(body1.bookingid).not.toBe(body2.bookingid);

    // Cleanup
    await bookingAPI.deleteBooking(body1.bookingid, TestDataFactory.cookieAuthHeader(authToken));
    await bookingAPI.deleteBooking(body2.bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

});
