/**
 * TC008 — GET /ping — HealthCheck
 * Source: Restful-booker API documentation (Restful-booker.pdf)
 *
 * DOCUMENTED BEHAVIOUR:
 *   Confirmed HTTP 201 Created (explicitly shown in PDF response example as "HTTP/1.1 201 Created")
 *   Response body: "Created"
 *
 * TESTS GROUPED BY HTTP CODE:
 *   [201 - Positive] TC_PING_001_P, TC_PING_002_P
 */

import { test, expect } from '../fixtures/api.fixture';

test.describe('GET /ping — HealthCheck', () => {

  // ─── HTTP 201 — Positive Flows ─────────────────────────────────────────────

  test('TC_PING_001_P | HTTP 201 | Health check returns 201 Created', async ({ pingAPI }) => {
    const response = await pingAPI.healthCheck();

    // Explicitly documented in PDF: HTTP/1.1 201 Created
    expect(response.status()).toBe(201);
  });

  test('TC_PING_002_P | HTTP 201 | Health check confirms API is reachable before test suite', async ({ pingAPI }) => {
    const response = await pingAPI.healthCheck();

    expect(response.status()).toBe(201);

    // The API is reachable — suitable as a smoke/pre-suite check
    const body = await response.text();
    expect(body).toBeTruthy();
  });

});
