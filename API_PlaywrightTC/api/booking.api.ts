import { APIRequestContext, APIResponse } from '@playwright/test';
import { Booking, GetBookingIdsQuery } from '../models/booking.model';

export class BookingAPI {
  constructor(private readonly request: APIRequestContext) {}

  // GET /booking — Returns all booking IDs (with optional query filters)
  // Documented params: firstname, lastname, checkin, checkout (all optional)
  // Documented response: 200 [{ bookingid: number }]
  async getBookingIds(query?: GetBookingIdsQuery): Promise<APIResponse> {
    // Strip undefined values so Playwright's params type is satisfied
    const params = query
      ? Object.fromEntries(
          Object.entries(query).filter(([, v]) => v !== undefined)
        ) as Record<string, string>
      : undefined;
    return this.request.get('/booking', { params });
  }

  // GET /booking/:id — Returns a specific booking
  // Documented Accept values: application/json | application/xml
  // Documented response: 200 Booking object
  async getBooking(id: number, accept = 'application/json'): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, {
      headers: { Accept: accept },
    });
  }

  // POST /booking — Creates a new booking
  // Documented response: 200 { bookingid: number, booking: Booking }
  async createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  // PUT /booking/:id — Full update of a booking (requires auth)
  // Auth: Cookie token OR Basic Authorization header (documented)
  // Documented response: 200 Booking object
  async updateBooking(
    id: number,
    booking: Booking,
    authHeaders: Record<string, string>
  ): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      data: booking,
      headers: authHeaders,
    });
  }

  // PATCH /booking/:id — Partial update of a booking (requires auth)
  // Auth: Cookie token OR Basic Authorization header (documented)
  // Documented response: 200 full Booking object
  async partialUpdateBooking(
    id: number,
    partial: Partial<Booking>,
    authHeaders: Record<string, string>
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      data: partial,
      headers: authHeaders,
    });
  }

  // DELETE /booking/:id — Deletes a booking (requires auth)
  // Auth: Cookie token OR Basic Authorization header (documented)
  // Documented response: "Success 200" with "Default HTTP 201 response" description
  async deleteBooking(
    id: number,
    authHeaders: Record<string, string>
  ): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, {
      headers: authHeaders,
    });
  }
}
