'use strict';

/**
 * TC_012, TC_020, TC_021 — Delete Booking
 * Endpoint : DELETE /booking/{id}
 * Source   : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author   : Piyush Pranav | Principal SDET
 *
 * Known API behaviors (from official docs — not bugs in tests):
 *  - DELETE returns 201 Created on success (not 200/204).
 *  - DELETE on a non-existent ID returns 405 Method Not Allowed (not 404).
 *  - Authorization header is NOT supported for DELETE — only Cookie: token=<value> works.
 */

const { test, expect } = require('@playwright/test');
const { getAuthToken, createBooking } = require('./helpers/apiHelpers');

// ─── Positive Tests ──────────────────────────────────────────────────────────

test.describe('Delete Booking — Positive Tests', () => {

  // TC_012 | DELETE /booking/{id} with valid Cookie token | Expected: 201 Created (API quirk)
  test('TC_012 — Delete an existing booking with valid token', async ({ request }) => {
    const authToken = await getAuthToken(request);
    const booking = await createBooking(request);
    const bookingId = booking.bookingid;

    const response = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${authToken}` },
    });

    // API quirk: documented behavior — 201 on successful delete
    expect(response.status()).toBe(201);
    expect(await response.text()).toContain('Created');
  });

});

// ─── Negative Tests ───────────────────────────────────────────────────────────

test.describe('Delete Booking — Negative Tests', () => {

  // TC_020 | DELETE /booking/999999 (non-existent ID) | Expected: 405 Method Not Allowed (API quirk)
  test('TC_020 — Delete a non-existent booking ID', async ({ request }) => {
    const authToken = await getAuthToken(request);

    const response = await request.delete('/booking/999999', {
      headers: { Cookie: `token=${authToken}` },
    });

    // API quirk: returns 405 for non-existent IDs (documented behavior)
    expect(response.status()).toBe(405);
  });

  // TC_021 | DELETE /booking/{id} using Authorization header | Expected: 403 Forbidden
  test('TC_021 — Delete booking using Authorization header instead of Cookie', async ({ request }) => {
    const authToken = await getAuthToken(request);
    const booking = await createBooking(request);
    const bookingId = booking.bookingid;

    const response = await request.delete(`/booking/${bookingId}`, {
      // Known API limitation: Basic Auth header not supported for DELETE
      headers: { Authorization: 'Basic YWRtaW46cGFzc3dvcmQxMjM=' },
    });

    expect(response.status()).toBe(403);
  });

});
