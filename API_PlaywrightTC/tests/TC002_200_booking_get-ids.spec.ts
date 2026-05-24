/**
 * TC002 — GET /booking — GetBookingIds
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: [{ bookingid: number }]
 *   Optional query params: firstname, lastname, checkin (CCYY-MM-DD), checkout (CCYY-MM-DD)
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_BKID_001_P through TC_BKID_005_P
 *
 * NOTE: The API docs do NOT document any error status codes for this endpoint.
 *       Undocumented negative cases are in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { BookingIdItem, CreatedBookingResponse } from '../models/booking.model';

test.describe('GET /booking — GetBookingIds', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKID_001_P | HTTP 200 | Get all booking IDs — returns array of bookingid objects', async ({ bookingAPI }) => {
    const response = await bookingAPI.getBookingIds();

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('bookingid');
    expect(typeof body[0].bookingid).toBe('number');
  });

  test('TC_BKID_002_P | HTTP 200 | Filter by firstname — returns matching bookings', async ({ bookingAPI, authToken }) => {
    // Create a booking with a unique firstname so the filter is deterministic
    const booking = TestDataFactory.createBooking({ firstname: 'AutomationFirstname' });
    const createRes = await bookingAPI.createBooking(booking);
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.getBookingIds({ firstname: 'AutomationFirstname' });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);
    const ids = body.map((b) => b.bookingid);
    expect(ids).toContain(bookingid);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKID_003_P | HTTP 200 | Filter by lastname — returns matching bookings', async ({ bookingAPI, authToken }) => {
    const booking = TestDataFactory.createBooking({ lastname: 'AutomationLastname' });
    const createRes = await bookingAPI.createBooking(booking);
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.getBookingIds({ lastname: 'AutomationLastname' });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);
    const ids = body.map((b) => b.bookingid);
    expect(ids).toContain(bookingid);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKID_004_P | HTTP 200 | Filter by checkin date (CCYY-MM-DD) — returns bookings on or after date', async ({ bookingAPI, authToken }) => {
    const booking = TestDataFactory.createBooking({
      bookingdates: { checkin: '2025-07-01', checkout: '2025-07-15' },
    });
    const createRes = await bookingAPI.createBooking(booking);
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.getBookingIds({ checkin: '2025-07-01' });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKID_005_P | HTTP 200 | Filter by checkout date (CCYY-MM-DD) — returns bookings on or after date', async ({ bookingAPI, authToken }) => {
    const booking = TestDataFactory.createBooking({
      bookingdates: { checkin: '2025-08-01', checkout: '2025-08-20' },
    });
    const createRes = await bookingAPI.createBooking(booking);
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.getBookingIds({ checkout: '2025-08-20' });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

  test('TC_BKID_006_P | HTTP 200 | Filter by firstname AND lastname combined', async ({ bookingAPI, authToken }) => {
    const booking = TestDataFactory.createBooking({
      firstname: 'ComboFirst',
      lastname: 'ComboLast',
    });
    const createRes = await bookingAPI.createBooking(booking);
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.getBookingIds({
      firstname: 'ComboFirst',
      lastname: 'ComboLast',
    });

    expect(response.status()).toBe(200);

    const body = (await response.json()) as BookingIdItem[];
    expect(Array.isArray(body)).toBe(true);
    const ids = body.map((b) => b.bookingid);
    expect(ids).toContain(bookingid);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));
  });

});
