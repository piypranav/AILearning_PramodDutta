import { test as base } from '@playwright/test';
import { AuthAPI } from '../api/auth.api';
import { BookingAPI } from '../api/booking.api';
import { PingAPI } from '../api/ping.api';
import { TestDataFactory } from '../utils/test-data.factory';
import { AuthTokenResponse, CreatedBookingResponse } from '../models/booking.model';

interface ApiFixtures {
  authAPI: AuthAPI;
  bookingAPI: BookingAPI;
  pingAPI: PingAPI;
  authToken: string;
  createdBookingId: number;
}

export const test = base.extend<ApiFixtures>({
  authAPI: async ({ request }, use) => {
    await use(new AuthAPI(request));
  },

  bookingAPI: async ({ request }, use) => {
    await use(new BookingAPI(request));
  },

  pingAPI: async ({ request }, use) => {
    await use(new PingAPI(request));
  },

  // Fetches a valid auth token before the test runs
  authToken: async ({ request }, use) => {
    const authAPI = new AuthAPI(request);
    const response = await authAPI.createToken(TestDataFactory.validCredentials());
    const body = (await response.json()) as AuthTokenResponse;
    await use(body.token);
  },

  // Creates a booking before the test and cleans it up after
  createdBookingId: async ({ request }, use) => {
    const bookingAPI = new BookingAPI(request);
    const authAPI = new AuthAPI(request);

    const tokenRes = await authAPI.createToken(TestDataFactory.validCredentials());
    const { token } = (await tokenRes.json()) as AuthTokenResponse;

    const createRes = await bookingAPI.createBooking(TestDataFactory.createBooking());
    const { bookingid } = (await createRes.json()) as CreatedBookingResponse;

    await use(bookingid);

    await bookingAPI.deleteBooking(bookingid, TestDataFactory.cookieAuthHeader(token));
  },
});

export { expect } from '@playwright/test';
