import { test, expect } from '@playwright/test';

const baseUrl = 'https://restful-booker.herokuapp.com';

async function getToken(request) {
    const response = await request.post(`${baseUrl}/auth`, {
        data: {
            username: 'admin',
            password: 'password123',
        },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.token).toBe('string');
    expect(body.token).toBeTruthy();
    return body.token;
}

function formatDate(date) {
    return date.toISOString().slice(0, 10);
}

function createBookingPayload() {
    const checkin = new Date();
    checkin.setUTCDate(checkin.getUTCDate() + 1);

    const checkout = new Date(checkin);
    checkout.setUTCDate(checkout.getUTCDate() + 4);

    return {
        firstname: 'Jim',
        lastname: 'Brown',
        totalprice: 111,
        depositpaid: true,
        bookingdates: {
            checkin: formatDate(checkin),
            checkout: formatDate(checkout),
        },
        additionalneeds: 'Breakfast',
    };
}

async function createBooking(request, payload, resource) {
    const response = await request.post(`${baseUrl}/booking`, {
        data: payload,
    });

    const body = await response.json();
    resource.bookingId = body.bookingid;

    expect(response.status()).toBe(200);
    expect(Number.isInteger(body.bookingid)).toBeTruthy();
    expect(body.booking).toEqual(payload);
    return body.bookingid;
}

async function deleteBooking(request, token, bookingId) {
    const response = await request.delete(`${baseUrl}/booking/${bookingId}`, {
        headers: {
            Cookie: `token=${token}`,
        },
    });

    return {
        status: response.status(),
        body: await response.text(),
    };
}

async function runWithCleanup({ request, token, resource, testBody }) {
    let testError;
    let cleanupError;

    try {
        await testBody();
    } catch (error) {
        testError = error;
    } finally {
        if (resource.bookingId && !resource.deleted) {
            try {
                const cleanup = await deleteBooking(request, token, resource.bookingId);
                if (cleanup.status !== 201) {
                    cleanupError = new Error(
                        `Cleanup DELETE failed with status ${cleanup.status}; response: ${cleanup.body}`
                    );
                }
            } catch (error) {
                cleanupError = new Error(`Cleanup DELETE threw an error: ${error.message}`);
            }
        }
    }

    if (testError && cleanupError) {
        throw new AggregateError(
            [testError, cleanupError],
            `Test failed and cleanup also failed. Test error: ${testError.message}; Cleanup error: ${cleanupError.message}`
        );
    }

    if (testError) {
        throw testError;
    }

    if (cleanupError) {
        throw cleanupError;
    }
}

test('API: authenticate successfully', async ({ request }) => {
    await getToken(request);
});

test('API: create booking', async ({ request }) => {
    const payload = createBookingPayload();
    const token = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);
        },
    });
});

test('API: get booking', async ({ request }) => {
    const payload = createBookingPayload();
    const token = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);

            const response = await request.get(`${baseUrl}/booking/${resource.bookingId}`);
            expect(response.status()).toBe(200);
            expect(await response.json()).toEqual(payload);
        },
    });
});

test('API: update booking', async ({ request }) => {
    const payload = createBookingPayload();
    const token = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);

            const updatedCheckout = new Date(`${payload.bookingdates.checkout}T00:00:00Z`);
            updatedCheckout.setUTCDate(updatedCheckout.getUTCDate() + 1);

            const updatedPayload = {
                ...payload,
                bookingdates: {
                    ...payload.bookingdates,
                    checkout: formatDate(updatedCheckout),
                },
            };

            const response = await request.put(`${baseUrl}/booking/${resource.bookingId}`, {
                headers: {
                    Cookie: `token=${token}`,
                    Accept: 'application/json',
                },
                data: updatedPayload,
            });

            expect(response.status()).toBe(200);
            expect(await response.json()).toEqual(updatedPayload);
        },
    });
});

test('API: delete booking', async ({ request }) => {
    const payload = createBookingPayload();
    const token = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);

            const deleteResponse = await request.delete(`${baseUrl}/booking/${resource.bookingId}`, {
                headers: {
                    Cookie: `token=${token}`,
                },
            });

            expect(deleteResponse.status()).toBe(201);
            resource.deleted = true;
            expect(await deleteResponse.text()).toBe('Created');

            const confirmDeletedResponse = await request.get(`${baseUrl}/booking/${resource.bookingId}`);
            expect(confirmDeletedResponse.status()).toBe(404);
            expect(await confirmDeletedResponse.text()).toBe('Not Found');
        },
    });
});

test('API: reject invalid authentication', async ({ request }) => {
    const response = await request.post(`${baseUrl}/auth`, {
        data: {
            username: 'invalid',
            password: 'invalid',
        },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ reason: 'Bad credentials' });
});

test('API: reject update without authentication', async ({ request }) => {
    const payload = createBookingPayload();
    const cleanupToken = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token: cleanupToken,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);

            const updatedPayload = {
                ...payload,
                firstname: 'Unauthorized',
            };

            const response = await request.put(`${baseUrl}/booking/${resource.bookingId}`, {
                headers: {
                    Accept: 'application/json',
                },
                data: updatedPayload,
            });

            expect(response.status()).toBe(403);
            expect(await response.text()).toBe('Forbidden');
        },
    });
});

test('API: reject delete without authentication', async ({ request }) => {
    const payload = createBookingPayload();
    const cleanupToken = await getToken(request);
    const resource = { bookingId: null, deleted: false };

    await runWithCleanup({
        request,
        token: cleanupToken,
        resource,
        testBody: async () => {
            resource.bookingId = await createBooking(request, payload, resource);

            const deleteResponse = await request.delete(`${baseUrl}/booking/${resource.bookingId}`);

            expect(deleteResponse.status()).toBe(403);
            expect(await deleteResponse.text()).toBe('Forbidden');

            const confirmExistsResponse = await request.get(`${baseUrl}/booking/${resource.bookingId}`);
            expect(confirmExistsResponse.status()).toBe(200);
            expect(await confirmExistsResponse.json()).toEqual(payload);
        },
    });
});

test('API: reject unknown booking retrieval', async ({ request }) => {
    const response = await request.get(`${baseUrl}/booking/999999999`);

    expect(response.status()).toBe(404);
    expect(await response.text()).toBe('Not Found');
});