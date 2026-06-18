'use strict';

/**
 * TC_002, TC_013, TC_014 — Authentication
 * Endpoint : POST /auth
 * Source   : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author   : Piyush Pranav | Principal SDET
 *
 * Notes:
 *  - Valid credentials: username=admin, password=password123
 *  - On success: returns { token: "<alphanumeric_token>" } with status 200
 *  - On failure: returns { reason: "Bad credentials" } with status 200 (API design quirk)
 */

const { test, expect } = require('@playwright/test');

// ─── Positive Tests ──────────────────────────────────────────────────────────

test.describe('Auth — Positive Tests', () => {

  // TC_002 | POST /auth with valid credentials | Expected: 200 + token
  test('TC_002 — Generate token with valid credentials', async ({ request }) => {
    const response = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('token');
    // Token is alphanumeric per API docs
    expect(body.token).toMatch(/^[a-zA-Z0-9]+$/);
  });

});

// ─── Negative Tests ───────────────────────────────────────────────────────────

test.describe('Auth — Negative Tests', () => {

  // TC_013 | POST /auth with wrong password | Expected: 200 + "Bad credentials"
  test('TC_013 — Attempt token generation with wrong password', async ({ request }) => {
    const response = await request.post('/auth', {
      data: { username: 'admin', password: 'wrongpassword' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('reason', 'Bad credentials');
  });

  // TC_014 | POST /auth with missing username | Expected: 200 + "Bad credentials"
  test('TC_014 — Submit auth request with missing username field', async ({ request }) => {
    const response = await request.post('/auth', {
      data: { password: 'password123' },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('reason', 'Bad credentials');
  });

});
