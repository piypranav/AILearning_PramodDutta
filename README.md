# Restful Booker — Playwright API Test Suite

> **JavaScript | Playwright | REST API Automation**
> Prepared by **Piyush Pranav** · Principal SDET
> API under test: [restful-booker.herokuapp.com](https://restful-booker.herokuapp.com/apidoc/index.html)

---

## Overview

This project contains **24 automated API test cases** (12 positive + 12 negative) for the [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) REST API, written in **JavaScript using Playwright's native API testing** (`@playwright/test`).

All test cases are derived strictly from the official API documentation following **Anti-Hallucination rules** — no assumed behavior, no invented status codes, every assertion is traceable to the docs.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) `^1.45.0` | API test runner & request context |
| Node.js `>=18` | Runtime |
| JavaScript (CommonJS) | Language |

---

## Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** (bundled with Node.js)
- Internet access to reach `https://restful-booker.herokuapp.com`

---

## Project Structure

```
Class4_n8nProject/
├── playwright.config.js              # Base URL, headers, reporter config
├── package.json                      # Dependencies & npm scripts
│
├── tests/
│   └── Playwright_API/
│       ├── helpers/
│       │   └── apiHelpers.js         # Shared: getAuthToken(), createBooking()
│       │
│       ├── 01_HealthCheck.spec.js    # TC_001  — GET /ping
│       ├── 02_Auth.spec.js           # TC_002, TC_013, TC_014 — POST /auth
│       ├── 03_GetBookings.spec.js    # TC_003–TC_006, TC_015, TC_023 — GET /booking
│       ├── 04_CreateBooking.spec.js  # TC_007, TC_008, TC_016, TC_017, TC_024 — POST /booking
│       ├── 05_UpdateBooking.spec.js  # TC_009–TC_011, TC_018, TC_019, TC_022 — PUT/PATCH
│       └── 06_DeleteBooking.spec.js  # TC_012, TC_020, TC_021 — DELETE /booking/{id}
│
├── APIValidation/
│   └── API_TestCases_RestfulBooker.docx  # Source test case document
│
├── mdFiles/
│   ├── 03_API_Test_Generation.md         # Prompt template used for generation
│   └── Anti_Hallucinations_Rules.md      # QA rules applied to all test cases
│
└── .claude/
    └── commands/
        └── runit.md                      # /runit custom Claude Code command
```

---

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/piypranav/AILearning_PramodDutta.git
cd AILearning_PramodDutta

git checkout APITesting_scratch

# 2. Install dependencies
npm install
```

---

## Running Tests

### Run all 24 tests
```bash
npm test
```

### Run by category
```bash
npm run test:health    # TC_001  — Health Check
npm run test:auth      # TC_002, TC_013, TC_014 — Auth
npm run test:get       # TC_003–TC_006, TC_015, TC_023 — Get Bookings
npm run test:create    # TC_007, TC_008, TC_016, TC_017, TC_024 — Create Booking
npm run test:update    # TC_009–TC_011, TC_018, TC_019, TC_022 — Update Booking
npm run test:delete    # TC_012, TC_020, TC_021 — Delete Booking
```

### Open HTML report (after a run)
```bash
npm run test:report
```

### Using the `/runit` Claude Code command
If you have [Claude Code](https://claude.ai/code) installed, type `/runit` inside this project to run all tests from within the AI assistant.

---

## API Endpoints Covered

| Endpoint | Method(s) | Purpose |
|---|---|---|
| `/ping` | GET | Health check |
| `/auth` | POST | Generate auth token |
| `/booking` | GET | Get all booking IDs (with optional filters) |
| `/booking` | POST | Create a new booking |
| `/booking/{id}` | GET | Get a specific booking |
| `/booking/{id}` | PUT | Full update (auth required) |
| `/booking/{id}` | PATCH | Partial update (auth required) |
| `/booking/{id}` | DELETE | Delete a booking (Cookie auth only) |

---

## Test Coverage

### Positive Tests (Happy Path)

| Test ID | Category | Method | Endpoint | Expected Status |
|---|---|---|---|---|
| TC_001 | Health Check | GET | `/ping` | 201 |
| TC_002 | Auth | POST | `/auth` | 200 + token |
| TC_003 | Get Bookings | GET | `/booking` | 200 + array |
| TC_004 | Get Bookings | GET | `/booking?firstname=Jim&lastname=Brown` | 200 |
| TC_005 | Get Bookings | GET | `/booking?checkin=2018-01-01` | 200 |
| TC_006 | Get Booking | GET | `/booking/{id}` | 200 + full object |
| TC_007 | Create Booking | POST | `/booking` (all fields) | 200 + bookingid |
| TC_008 | Create Booking | POST | `/booking` (no additionalneeds) | 200 + bookingid |
| TC_009 | Update Booking | PUT | `/booking/{id}` (Cookie auth) | 200 |
| TC_010 | Update Booking | PUT | `/booking/{id}` (Basic Auth) | 200 |
| TC_011 | Partial Update | PATCH | `/booking/{id}` | 200 |
| TC_012 | Delete Booking | DELETE | `/booking/{id}` | **201** ¹ |

### Negative Tests (Error / Boundary Scenarios)

| Test ID | Category | Method | Endpoint | Expected Status |
|---|---|---|---|---|
| TC_013 | Auth | POST | `/auth` (wrong password) | 200 + `Bad credentials` |
| TC_014 | Auth | POST | `/auth` (missing username) | 200 + `Bad credentials` |
| TC_015 | Get Booking | GET | `/booking/999999` | 404 |
| TC_016 | Create Booking | POST | `/booking` (missing firstname) | 500 |
| TC_017 | Create Booking | POST | `/booking` (invalid date format) | 500 |
| TC_018 | Update Booking | PUT | `/booking/{id}` (no auth) | 403 |
| TC_019 | Update Booking | PUT | `/booking/{id}` (invalid token) | 403 |
| TC_020 | Delete Booking | DELETE | `/booking/999999` | **405** ² |
| TC_021 | Delete Booking | DELETE | `/booking/{id}` (Authorization header) | **403** ³ |
| TC_022 | Partial Update | PATCH | `/booking/{id}` (no auth) | 403 |
| TC_023 | Get Booking | GET | `/booking/abc` (non-numeric ID) | 404 |
| TC_024 | Create Booking | POST | `/booking` (totalprice as string) | 500 |

---

## Known API Behaviors

These are documented quirks of Restful Booker — **not bugs in the tests**:

| # | Behavior |
|---|---|
| ¹ | `DELETE /booking/{id}` returns **201 Created** on success (not 200 or 204) |
| ² | `DELETE /booking/{id}` on a non-existent ID returns **405 Method Not Allowed** (not 404) |
| ³ | `DELETE` does **not** support `Authorization` header — only `Cookie: token=<value>` works |
| — | Auth failures return **HTTP 200** with `{ "reason": "Bad credentials" }` (not 401) |
| — | API resets to 10 pre-loaded records every ~10 minutes |
| — | Filtering by `checkout` date may return inconsistent results (known upstream bug) |

---

## Authentication

| Method | Format |
|---|---|
| Cookie (recommended) | `Cookie: token=<token>` — obtain via `POST /auth` |
| Basic Auth | `Authorization: Basic YWRtaW46cGFzc3dvcmQxMjM=` (`admin:password123`) |

> **Note:** Basic Auth is supported for `PUT` and `PATCH` but **NOT** for `DELETE`.

---

## Author

| Field | Value |
|---|---|
| Name | Piyush Pranav |
| Role | Principal SDET |
| Email | piy.pranav@gmail.com |
| GitHub | [@piypranav](https://github.com/piypranav) |

---

## License

MIT
