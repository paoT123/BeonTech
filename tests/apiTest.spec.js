import { test, expect } from '@playwright/test';

test('testing api', async ({ request }) => {
    //  Generate an auth token
    const response = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            username: 'admin',
            password: 'password123',
        },
    });
    expect(response.status()).toBe(200);
    const authBody = await response.json();
    const token = authBody.token;
    expect(token).toBeTruthy();

    // POST /booking 
    const payload = {
        firstname: 'Jim',
        lastname: 'Brown',
        totalprice: 111,
        depositpaid: true,
        bookingdates: {
            checkin: '2026-12-01',
            checkout: '2026-12-05',
        },
        additionalneeds: 'Breakfast',
    };

    const createBookingResponse = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: payload,
    });
    expect(createBookingResponse.status()).toBe(200);
    const bookingResponseBody = await createBookingResponse.json();
    const bookingId = bookingResponseBody.bookingid;

    //  GET using extracted ID  Validate response data matches
    const getBookingResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getBookingResponse.status()).toBe(200);
    const getBookingResponseBody = await getBookingResponse.json();
    expect(getBookingResponseBody).toEqual(payload);

    // PUT request (requires Auth Token in header) 
    const updatedPayload = {
        ...payload,
        bookingdates: {
            ...payload.bookingdates,
            checkout: '2026-12-10',
        },
    };

    const updateBookingResponse = await request.put(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            Cookie: `token=${token}`,
            Accept: 'application/json',
        },
        data: updatedPayload,
    });
    expect(updateBookingResponse.status()).toBe(200);
    const updateBookingResponseBody = await updateBookingResponse.json();
    expect(updateBookingResponseBody.bookingdates.checkout).toBe('2026-12-10');

    // Delete Booking
    const deleteBookingResponse = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            Cookie: `token=${token}`,
        },
    });
    expect(deleteBookingResponse.status()).toBe(201);

    const confirmDeletedResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(confirmDeletedResponse.status()).toBe(404);
});
