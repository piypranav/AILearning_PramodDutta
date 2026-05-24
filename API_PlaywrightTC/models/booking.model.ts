// Source: Restful-booker API documentation (Restful-booker.pdf)

export interface BookingDates {
  checkin: string;  // Format: CCYY-MM-DD
  checkout: string; // Format: CCYY-MM-DD
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string; // optional per docs
}

export interface CreatedBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface BookingIdItem {
  bookingid: number;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthTokenResponse {
  token: string;
}

export interface GetBookingIdsQuery {
  [key: string]: string | undefined;
  firstname?: string;  // optional filter
  lastname?: string;   // optional filter
  checkin?: string;    // optional filter, format: CCYY-MM-DD
  checkout?: string;   // optional filter, format: CCYY-MM-DD
}
