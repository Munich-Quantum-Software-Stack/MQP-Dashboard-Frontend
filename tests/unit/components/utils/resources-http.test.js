/**
 * resources-http.test.js - Unit tests for resources API helper (fetchResources)
 */

import { http, HttpResponse } from 'msw';
import { vi } from 'vitest';
import { server } from '@test/server';
import { fetchResources } from '@utils/resources-http';
import { resourcesResponse } from '@test/fixtures/resources-response';

const API_BASE = 'https://api.test';

describe('resources-http API helper', () => {
  // Set up and restore test API endpoint environment variable
  beforeAll(() => {
    vi.stubEnv('REACT_APP_API_ENDPOINT', API_BASE);
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // Test successful fetch: verify auth header is sent and JSON payload is returned
  it('fetchResources returns JSON payload', async () => {
    server.use(
      http.get(`${API_BASE}/resources`, (req) => {
        expect(req.request.headers.get('authorization')).toBe('Bearer token');
        return HttpResponse.json(resourcesResponse);
      }),
    );

    const data = await fetchResources({ access_token: 'token', signal: undefined });
    expect(data).toEqual(resourcesResponse);
  });

  it('composes the same-origin /api URL and sends the Bearer token', async () => {
    vi.stubEnv('REACT_APP_API_ENDPOINT', '/api');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(resourcesResponse),
    });

    try {
      await fetchResources({ access_token: 'token', signal: undefined });
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/resources',
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer token' }),
        }),
      );
    } finally {
      fetchSpy.mockRestore();
      vi.stubEnv('REACT_APP_API_ENDPOINT', API_BASE);
    }
  });

  // Test error handling: verify descriptive error with code and backend details is thrown
  it('fetchResources throws descriptive error when backend fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    server.use(
      http.get(`${API_BASE}/resources`, () => {
        return HttpResponse.json(
          { error_message: 'Inventory service unavailable – please retry.' },
          { status: 500 },
        );
      }),
    );

    await expect(
      fetchResources({ access_token: 'token', signal: undefined }),
    ).rejects.toMatchObject({
      message: 'Could not fetch resources!',
      code: 500,
      details: 'Inventory service unavailable – please retry.',
    });

    consoleSpy.mockRestore();
  });
});
