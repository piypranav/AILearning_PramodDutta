'use strict';

/**
 * TC_001 — Health Check
 * Endpoint : GET /ping
 * Source   : Restful Booker API Docs — https://restful-booker.herokuapp.com/apidoc/index.html
 * Author   : Piyush Pranav | Principal SDET
 */

const { test, expect } = require('@playwright/test');

test.describe('Health Check', () => {

  // TC_001 | GET /ping | Expected: 201 Created
  test('TC_001 — Verify API is up and running', async ({ request }) => {
    const response = await request.get('/ping');

    expect(response.status()).toBe(201);
    expect(await response.text()).toContain('Created');
  });

});
