/**
 * TC007 — DELETE /booking/:id — DeleteBooking
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success: "Success 200" section header, field description says "Default HTTP 201 response"
 *   Auth: Cookie token=<token> OR Authorization: Basic <base64> (both documented)
 *
 * IMPORTANT NOTE ON STATUS CODE:
 *   The PDF labels the success section as "200" but the field description states
 *   "Default HTTP 201 response" — the same pattern used for /ping which is explicitly
 *   shown as HTTP/1.1 201 Created in the docs. Tests expect 201.
 *   Inference (low confidence): DELETE returns 201 based on /ping documentation pattern.
 *   If tests fail on status, change expect(201) to expect(200) and re-verify against live API.
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [201 - Positive] TC_BKDEL_001_P, TC_BKDEL_002_P
 *   [200 - Verify delete took effect] TC_BKDEL_003_P
 *
 * NOTE: Behaviour without auth and double-delete are NOT documented in the PDF.
 *       Those cases are in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { CreatedBookingResponse, AuthTokenResponse } from '../models/booking.model';

test.describe('DELETE /booking/:id — DeleteBooking', () => {

  // ─── HTTP 201 — Positive Flows ─────────────────────────────────────────────

  test('TC_BKDEL_001_P | HTTP 201 | Delete booking with Cookie token auth', async ({ bookingAPI, authToken }) => {
    // Create a fresh booking to delete so no other test is affected
    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.deleteBooking(
      bookingid,
      TestDataFactory.cookieAuthHeader(authToken)
    );

    // Docs section header: "Success 200"; field description: "Default HTTP 201 response"
    // See file-level note above regarding status code ambiguity.
    expect(response.status()).toBe(201);
  });

  test('TC_BKDEL_002_P | HTTP 201 | Delete booking with Basic auth header', async ({ bookingAPI }) => {
    // Basic auth is documented as alternative to Cookie for DELETE
    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.deleteBooking(
      bookingid,
      TestDataFactory.basicAuthHeader()
    );

    expect(response.status()).toBe(201);
  });

  test('TC_BKDEL_003_P | HTTP 200 | After deletion, GET confirms booking is no longer accessible', async ({ bookingAPI, authAPI }) => {
    const tokenRes = await authAPI.createToken(TestDataFactory.validCredentials());
    const { token } = (await tokenRes.json()) as AuthTokenResponse;

    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    // Delete the booking
    const deleteRes = await bookingAPI.deleteBooking(
      bookingid,
      TestDataFactory.cookieAuthHeader(token)
    );
    expect(deleteRes.status()).toBe(201);

    // Verify deletion: GET should no longer return this booking
    // NOTE: the specific error status for a deleted booking is NOT documented in the PDF.
    // We only assert it is no longer 200 OK.
    const getRes = await bookingAPI.getBooking(bookingid);
    expect(getRes.status()).not.toBe(200);
  });

});
