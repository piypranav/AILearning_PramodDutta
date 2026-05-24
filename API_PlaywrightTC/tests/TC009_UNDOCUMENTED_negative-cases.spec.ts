/**
 * TC009 — UNDOCUMENTED Negative / Error Cases
 *
 * ⚠️  IMPORTANT: NONE of the test cases in this file are based on the Restful-booker
 *     API documentation (Restful-booker.pdf). The PDF does NOT document any error
 *     status codes (400, 401, 403, 404, 500) for ANY endpoint.
 *
 * These tests are included to cover common negative scenarios observed in REST APIs.
 * The expected status codes below are based on general REST API conventions, NOT
 * on anything stated in the Restful-booker PDF.
 *
 * ACTION REQUIRED: Review each test, run against the live API, and verify the actual
 * status code before promoting these to your main regression suite.
 *
 * Each test is marked with:
 *   [NOT IN PDF] — the expected behaviour is NOT documented
 *   [INFERRED]   — status code is an educated guess based on REST conventions
 *
 * To skip this file during normal runs: playwright test --ignore tests/TC009
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { CreatedBookingResponse, AuthTokenResponse } from '../models/booking.model';

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth — Error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] POST /auth — Invalid credential cases', () => {

  test('TC_AUTH_N001 | [NOT IN PDF] | Wrong password — actual API returns 200 with reason:"Bad credentials"', async ({ authAPI }) => {
    /**
     * [NOT IN PDF] The docs do NOT document error behaviour for /auth.
     * Observation from live API: the endpoint returns HTTP 200 even for bad credentials,
     * with body { "reason": "Bad credentials" } instead of a token.
     * This is unusual REST behaviour — verify and decide whether to include.
     * [INFERRED] Expected: 200 with no token
     */
    const response = await authAPI.createToken({
      username: 'admin',
      password: 'wrongpassword',
    });

    // [NOT IN PDF] Restful-booker returns 200 even on auth failure
    expect(response.status()).toBe(200);
    const body = await response.json();
    // [NOT IN PDF] body should NOT contain a 'token' key — verify live
    expect(body).not.toHaveProperty('token');
  });

  test('TC_AUTH_N002 | [NOT IN PDF] | Wrong username — no token returned', async ({ authAPI }) => {
    /**
     * [NOT IN PDF] Behaviour for wrong username is not in the PDF.
     * [INFERRED] Expecting 200 with error body based on known API behaviour.
     */
    const response = await authAPI.createToken({
      username: 'unknownuser',
      password: 'password123',
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).not.toHaveProperty('token');
  });

  test('TC_AUTH_N003 | [NOT IN PDF] | Empty credentials — response behaviour unknown', async ({ authAPI }) => {
    /**
     * [NOT IN PDF] Empty string credentials not covered in the PDF.
     * [INFERRED] Expecting either 200 with error or 400 Bad Request.
     */
    const response = await authAPI.createToken({ username: '', password: '' });

    // Acceptable: 200 (with error body) or 400 — verify against live API
    expect([200, 400]).toContain(response.status());
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// GET /booking/:id — Error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] GET /booking/:id — Invalid ID cases', () => {

  test('TC_BKGET_N001 | [NOT IN PDF] | Non-existent booking ID — 404 Not Found expected', async ({ bookingAPI }) => {
    /**
     * [NOT IN PDF] The docs do not document the response for a non-existent ID.
     * [INFERRED] Standard REST convention: 404 Not Found.
     * Verify actual status against live API before adding to main suite.
     */
    const response = await bookingAPI.getBooking(999999999);

    // [INFERRED] 404 expected — verify live
    expect(response.status()).toBe(404);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// POST /booking — Error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] POST /booking — Missing required field cases', () => {

  test('TC_BKCR_N001 | [NOT IN PDF] | Missing firstname — error response expected', async ({ bookingAPI, authToken }) => {
    /**
     * [NOT IN PDF] The PDF does not document what happens when required fields are missing.
     * [INFERRED] Expecting 400 Bad Request or 500 Internal Server Error.
     * Restful-booker is known to return 500 for missing fields — verify live.
     */
    const invalidPayload = {
      // firstname deliberately omitted
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: { checkin: '2025-01-01', checkout: '2025-01-15' },
    };

    const response = await bookingAPI.createBooking(invalidPayload as any);

    // [INFERRED] 400 or 500 — verify live
    expect([400, 500]).toContain(response.status());
  });

  test('TC_BKCR_N002 | [NOT IN PDF] | Missing bookingdates — error response expected', async ({ bookingAPI }) => {
    /**
     * [NOT IN PDF] bookingdates is a required nested object — omitting it is not covered in PDF.
     * [INFERRED] Expecting 400 or 500.
     */
    const invalidPayload = {
      firstname: 'Jim',
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      // bookingdates deliberately omitted
    };

    const response = await bookingAPI.createBooking(invalidPayload as any);

    expect([400, 500]).toContain(response.status());
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /booking/:id — Auth error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] PUT /booking/:id — No auth cases', () => {

  test('TC_BKPUT_N001 | [NOT IN PDF] | Update without any auth header — 403 expected', async ({ bookingAPI, createdBookingId }) => {
    /**
     * [NOT IN PDF] The PDF marks Cookie and Authorization as "optional" headers but
     * does not document what happens when both are absent.
     * [INFERRED] Expecting 403 Forbidden based on REST convention.
     * Verify actual status against live API.
     */
    const response = await bookingAPI.updateBooking(
      createdBookingId,
      TestDataFactory.updatedBooking(),
      {} // no auth headers
    );

    // [INFERRED] 403 expected — verify live
    expect(response.status()).toBe(403);
  });

  test('TC_BKPUT_N002 | [NOT IN PDF] | Update with invalid token — 403 expected', async ({ bookingAPI, createdBookingId }) => {
    /**
     * [NOT IN PDF] Behaviour for an invalid/expired token is not documented.
     * [INFERRED] Expecting 403 Forbidden.
     */
    const response = await bookingAPI.updateBooking(
      createdBookingId,
      TestDataFactory.updatedBooking(),
      { Cookie: 'token=invalidtoken123' }
    );

    // [INFERRED] 403 expected — verify live
    expect(response.status()).toBe(403);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /booking/:id — Auth error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] PATCH /booking/:id — No auth cases', () => {

  test('TC_BKPAT_N001 | [NOT IN PDF] | Partial update without auth — 403 expected', async ({ bookingAPI, createdBookingId }) => {
    /**
     * [NOT IN PDF] Behaviour without auth is not documented.
     * [INFERRED] Expecting 403 Forbidden.
     */
    const response = await bookingAPI.partialUpdateBooking(
      createdBookingId,
      { firstname: 'NoAuth' },
      {} // no auth headers
    );

    expect(response.status()).toBe(403);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /booking/:id — Error cases
// ─────────────────────────────────────────────────────────────────────────────

test.describe('[NOT IN PDF] DELETE /booking/:id — Error cases', () => {

  test('TC_BKDEL_N001 | [NOT IN PDF] | Delete without auth — 403 expected', async ({ bookingAPI }) => {
    /**
     * [NOT IN PDF] Behaviour for DELETE without auth is not documented.
     * [INFERRED] Expecting 403 Forbidden.
     */
    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    const response = await bookingAPI.deleteBooking(bookingid, {}); // no auth

    // [INFERRED] 403 expected — verify live
    expect(response.status()).toBe(403);

    // Cleanup: delete with valid auth if needed
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.basicAuthHeader());
  });

  test('TC_BKDEL_N002 | [NOT IN PDF] | Delete already-deleted booking — 404 or 405 expected', async ({ bookingAPI, authToken }) => {
    /**
     * [NOT IN PDF] Behaviour for deleting a non-existent / already-deleted booking is not documented.
     * [INFERRED] Expecting 404 Not Found or 405 Method Not Allowed.
     * Verify actual status against live API.
     */
    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    // First delete — should succeed
    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(authToken));

    // Second delete of the same ID
    const response = await bookingAPI.deleteBooking(
      bookingid,
      TestDataFactory.cookieAuthHeader(authToken)
    );

    // [INFERRED] 404 or 405 expected — verify live
    expect([404, 405]).toContain(response.status());
  });

  test('TC_BKDEL_N003 | [NOT IN PDF] | Delete non-existent booking ID — 405 observed live', async ({ bookingAPI }) => {
    /**
     * [NOT IN PDF] Behaviour for a non-existent ID is not documented.
     * Live API returns 405 Method Not Allowed for a non-existent booking ID.
     * (Initial inference was 404 — corrected after live verification.)
     */
    const response = await bookingAPI.deleteBooking(
      999999999,
      TestDataFactory.basicAuthHeader()
    );

    expect(response.status()).toBe(405);
  });

});
