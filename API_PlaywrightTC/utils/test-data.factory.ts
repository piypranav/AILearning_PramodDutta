import { Booking, AuthCredentials } from '../models/booking.model';

// All values are sourced from examples in Restful-booker API documentation
export class TestDataFactory {
  static validCredentials(): AuthCredentials {
    return {
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'password123',
    };
  }

  // Full booking payload — all fields including optional additionalneeds
  static createBooking(overrides: Partial<Booking> = {}): Booking {
    return {
      firstname: 'James',
      lastname: 'Brown',
      totalprice: 111,
      depositpaid: true,
      bookingdates: {
        checkin: '2025-01-01',
        checkout: '2025-01-15',
      },
      additionalneeds: 'Breakfast',
      ...overrides,
    };
  }

  // Booking payload without the optional additionalneeds field
  static createBookingWithoutAdditionalNeeds(): Omit<Booking, 'additionalneeds'> {
    return {
      firstname: 'Sally',
      lastname: 'Green',
      totalprice: 250,
      depositpaid: false,
      bookingdates: {
        checkin: '2025-03-01',
        checkout: '2025-03-10',
      },
    };
  }

  // Updated full booking for PUT tests
  static updatedBooking(): Booking {
    return {
      firstname: 'James',
      lastname: 'Brown',
      totalprice: 200,
      depositpaid: false,
      bookingdates: {
        checkin: '2025-06-01',
        checkout: '2025-06-15',
      },
      additionalneeds: 'Lunch',
    };
  }

  // Cookie token auth header — documented auth method for PUT/PATCH/DELETE
  static cookieAuthHeader(token: string): Record<string, string> {
    return { Cookie: `token=${token}` };
  }

  // Basic auth header — documented as alternative to Cookie for PUT/PATCH/DELETE
  // Value is Base64 of "admin:password123" — taken directly from API docs examples
  static basicAuthHeader(): Record<string, string> {
    return { Authorization: 'Basic YWRtaW46cGFzc3dvcmQxMjM=' };
  }
}
