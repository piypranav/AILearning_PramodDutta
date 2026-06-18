'use strict';

/**
 * Obtains a valid auth token from POST /auth using admin credentials.
 * Returns the token string.
 */
async function getAuthToken(request) {
  const response = await request.post('/auth', {
    data: { username: 'admin', password: 'password123' },
  });
  const body = await response.json();
  return body.token;
}

/**
 * Creates a new booking and returns the full response body { bookingid, booking }.
 * Pass a custom bookingData object to override the default payload.
 */
async function createBooking(request, bookingData) {
  const payload = bookingData || {
    firstname: 'Sally',
    lastname: 'Brown',
    totalprice: 111,
    depositpaid: true,
    bookingdates: { checkin: '2018-01-01', checkout: '2019-01-01' },
    additionalneeds: 'Breakfast',
  };
  const response = await request.post('/booking', { data: payload });
  return await response.json();
}

module.exports = { getAuthToken, createBooking };
