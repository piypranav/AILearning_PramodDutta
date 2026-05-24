/**
 * TC001 — POST /auth — CreateToken
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Success 200: { token: string }
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [200 - Positive] TC_AUTH_001_P, TC_AUTH_002_P
 *
 * NOTE: The API docs do NOT document any error status codes for this endpoint.
 *       Negative / invalid-credential tests are in TC009_UNDOCUMENTED_negative-cases.spec.ts
 */

import { test, expect } from '../fixtures/api.fixture';
import { TestDataFactory } from '../utils/test-data.factory';
import { AuthTokenResponse } from '../models/booking.model';

test.describe('POST /auth — CreateToken', () => {

  // ─── HTTP 200 — Positive Flows ─────────────────────────────────────────────

  test('TC_AUTH_001_P | HTTP 200 | Valid credentials return a token', async ({ authAPI }) => {
    const response = await authAPI.createToken(TestDataFactory.validCredentials());

    expect(response.status()).toBe(200);

    const body = (await response.json()) as AuthTokenResponse;
    expect(body).toHaveProperty('token');
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('TC_AUTH_002_P | HTTP 200 | Token is a non-empty string usable for authenticated requests', async ({ authAPI, bookingAPI }) => {
    const tokenResponse = await authAPI.createToken(TestDataFactory.validCredentials());
    expect(tokenResponse.status()).toBe(200);

    const { token } = (await tokenResponse.json()) as AuthTokenResponse;
    expect(typeof token).toBe('string');
    expect(token.trim().length).toBeGreaterThan(0);

    // Verify token actually works by using it on a PUT (requires auth)
    // Create a booking first, then update with the token
    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = await createRes.json();

    const updateRes = await bookingAPI.updateBooking(
      bookingid,
      TestDataFactory.updatedBooking(),
      { Cookie: `token=${token}` }
    );
    expect(updateRes.status()).toBe(200);

    // Cleanup
    await bookingAPI.deleteBooking(bookingid, { Cookie: `token=${token}` });
  });

});
