/**
 * TC005 — PUT /booking/:id — UpdateBooking
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: Updated Booking object (all fields, no bookingid wrapper)
 *   Auth: Cookie token=<token> OR Authorization: Basic <base64> (both documented)
 *   Required fields: ALL booking fields (firstname, lastname, totalprice, depositpaid,
 *                    bookingdates.checkin, bookingdates.checkout)
 *   Optional fields: additionalneeds
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_BKPUT_001_P through TC_BKPUT_004_P
 *
 * NOTE: Behaviour without auth is NOT documented in the PDF.
 *       That case is in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { Booking } from '../models/booking.model';

test.describe('PUT /booking/:id — UpdateBooking', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKPUT_001_P | HTTP 200 | Full update with Cookie token auth — returns updated booking', async ({ bookingAPI, createdBookingId, authToken }) => {
    const updatedPayload = TestDataFactory.updatedBooking();

    const response = await bookingAPI.updateBooking(
      createdBookingId,
      updatedPayload,
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;

    // Documented response: the updated booking object (no bookingid in PUT response)
    expect(body.firstname).toBe(updatedPayload.firstname);
    expect(body.lastname).toBe(updatedPayload.lastname);
    expect(body.totalprice).toBe(updatedPayload.totalprice);
    expect(body.depositpaid).toBe(updatedPayload.depositpaid);
    expect(body.bookingdates.checkin).toBe(updatedPayload.bookingdates.checkin);
    expect(body.bookingdates.checkout).toBe(updatedPayload.bookingdates.checkout);
    expect(body.additionalneeds).toBe(updatedPayload.additionalneeds);
  });

  test('TC_BKPUT_002_P | HTTP 200 | Full update with Basic auth header — returns updated booking', async ({ bookingAPI, createdBookingId }) => {
    // Basic auth is explicitly documented as an alternative to Cookie token
    const updatedPayload = TestDataFactory.updatedBooking();

    const response = await bookingAPI.updateBooking(
      createdBookingId,
      updatedPayload,
      TestDataFactory.basicAuthHeader()
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.firstname).toBe(updatedPayload.firstname);
    expect(body.lastname).toBe(updatedPayload.lastname);
    expect(body.totalprice).toBe(updatedPayload.totalprice);
    expect(body.depositpaid).toBe(updatedPayload.depositpaid);
    expect(body.bookingdates.checkin).toBe(updatedPayload.bookingdates.checkin);
    expect(body.bookingdates.checkout).toBe(updatedPayload.bookingdates.checkout);
  });

  test('TC_BKPUT_003_P | HTTP 200 | Update changes all fields and GET reflects the new values', async ({ bookingAPI, createdBookingId, authToken }) => {
    const updatedPayload = TestDataFactory.createBooking({
      firstname: 'UpdatedFirst',
      lastname: 'UpdatedLast',
      totalprice: 999,
      depositpaid: false,
      bookingdates: { checkin: '2025-09-01', checkout: '2025-09-10' },
      additionalneeds: 'Late checkout',
    });

    const putResponse = await bookingAPI.updateBooking(
      createdBookingId,
      updatedPayload,
      TestDataFactory.cookieAuthHeader(authToken)
    );
    expect(putResponse.status()).toBe(200);

    // Verify GET returns the updated values
    const getResponse = await bookingAPI.getBooking(createdBookingId);
    expect(getResponse.status()).toBe(200);

    const body = (await getResponse.json()) as Booking;
    expect(body.firstname).toBe('UpdatedFirst');
    expect(body.lastname).toBe('UpdatedLast');
    expect(body.totalprice).toBe(999);
    expect(body.depositpaid).toBe(false);
    expect(body.additionalneeds).toBe('Late checkout');
  });

  test('TC_BKPUT_004_P | HTTP 200 | Update depositpaid from true to false', async ({ bookingAPI, createdBookingId, authToken }) => {
    // Original booking has depositpaid: true; verify it can be toggled to false
    const payload = TestDataFactory.updatedBooking(); // depositpaid: false

    const response = await bookingAPI.updateBooking(
      createdBookingId,
      payload,
      TestDataFactory.cookieAuthHeader(authToken)
    );

    expect(response.status()).toBe(200);

    const body = (await response.json()) as Booking;
    expect(body.depositpaid).toBe(false);
  });

});
