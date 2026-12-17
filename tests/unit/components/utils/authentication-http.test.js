/**
 * authentication-http.test.js - Unit tests for login API helper function with various response scenarios
 */

import { http, HttpResponse } from 'msw';
import { vi } from 'vitest';
import { server } from '@test/server';
import { fetchLogin } from '@utils/authentication-http';
import { loginSuccessResponse } from '@test/fixtures/authentication-response';

const API_BASE = 'https://api.test';

describe('authentication-http API helper', () => {
  let consoleInfoSpy;

  // Set up test API endpoint and suppress console.info during tests
  beforeAll(() => {
    vi.stubEnv('REACT_APP_API_ENDPOINT', API_BASE);
    consoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    consoleInfoSpy.mockRestore();
  });

  // Test successful login: verify credentials are posted and response JSON is returned
  it('fetchLogin posts credentials and returns response JSON', async () => {
    const credentials = {
      identity: 'researcher@example.com',
      secret: 'correct-horse-battery-staple',
    };
    let capturedBody;

    server.use(
      http.post(`${API_BASE}/login`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json(loginSuccessResponse);
      }),
    );

    const result = await fetchLogin(credentials);
    expect(capturedBody).toEqual(credentials);
    expect(result).toEqual(loginSuccessResponse);
  });

  // Test 401 unauthorized: verify friendly authentication error is thrown
  it('fetchLogin throws a friendly message for 401 responses', async () => {
    server.use(
      http.post(`${API_BASE}/login`, () => {
        return HttpResponse.json(
          { error: 'invalid_credentials', error_message: 'Invalid identity or secret.' },
          { status: 401 },
        );
      }),
    );

    await expect(fetchLogin({ identity: 'user', secret: 'bad' })).rejects.toMatchObject({
      message: 'Authentication failed.',
    });
  });

  // Test 500 server error: verify generic error message is thrown
  it('fetchLogin throws a generic error for other failures', async () => {
    server.use(
      http.post(`${API_BASE}/login`, () => {
        return HttpResponse.json(
          { error: 'internal_error', request_id: 'req-9f2b' },
          { status: 500 },
        );
      }),
    );

    await expect(fetchLogin({ identity: 'user', secret: 'error' })).rejects.toMatchObject({
      message: 'Internal Server Error! Please try again later.',
    });
  });
});
