/**
 * tokens-http.test.js - Unit tests for token API helpers (fetchUserLimits, fetchTokens, createNewToken, revokeToken)
 */

import { http, HttpResponse } from 'msw';
import { vi } from 'vitest';
import { server } from '@test/server';
import { fetchUserLimits, fetchTokens, createNewToken, revokeToken } from '@utils/tokens-http';
import {
  tokensUserLimitsResponse,
  tokensListResponse,
  createTokenRequestPayload,
  createTokenResponse,
  revokeTokenResponse,
} from '@test/fixtures/tokens-responses';

const API_BASE = 'https://api.test';

describe('tokens-http API helpers', () => {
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

  // Test fetchUserLimits returns parsed data with correct auth header
  it('fetchUserLimits returns parsed data when response is OK', async () => {
    let capturedAuth;

    server.use(
      http.get(`${API_BASE}/tokens/user_limits`, (req) => {
        capturedAuth = req.request.headers.get('authorization');
        return HttpResponse.json(tokensUserLimitsResponse);
      }),
    );

    const result = await fetchUserLimits({ access_token: 'test-token', signal: undefined });

    expect(capturedAuth).toBe('Bearer test-token');
    expect(result).toEqual(tokensUserLimitsResponse);
  });

  // Test fetchUserLimits throws error with status code on failure
  it('fetchUserLimits throws with status attached on failure', async () => {
    server.use(
      http.get(`${API_BASE}/tokens/user_limits`, () => {
        return new HttpResponse(null, { status: 503 });
      }),
    );

    await expect(
      fetchUserLimits({ access_token: 'test-token', signal: undefined }),
    ).rejects.toMatchObject({ message: 'Could not fetch user limits!', code: 503 });
  });

  // Test fetchTokens returns token list and sends Bearer auth header
  it('fetchTokens returns token list and sends auth header', async () => {
    server.use(
      http.get(`${API_BASE}/tokens`, (req) => {
        expect(req.request.headers.get('authorization')).toBe('Bearer token-123');
        return HttpResponse.json(tokensListResponse);
      }),
    );

    const result = await fetchTokens({ access_token: 'token-123', signal: undefined });
    expect(result).toEqual(tokensListResponse.tokens);
  });

  // Test fetchTokens throws error when backend rejects request
  it('fetchTokens throws when backend rejects request', async () => {
    server.use(
      http.get(`${API_BASE}/tokens`, () => {
        return HttpResponse.json(
          { error: 'unauthorized', error_message: 'Access token expired.' },
          { status: 401 },
        );
      }),
    );

    await expect(
      fetchTokens({ access_token: 'token-123', signal: undefined }),
    ).rejects.toMatchObject({ message: 'Could not fetch tokens.', code: 401 });
  });

  // Test createNewToken posts payload and returns created token data
  it('createNewToken posts payload and returns created token data', async () => {
    let capturedBody;
    let capturedAuth;

    server.use(
      http.post(`${API_BASE}/tokens/new`, async (req) => {
        capturedAuth = req.request.headers.get('authorization');
        capturedBody = await req.request.json();
        return HttpResponse.json(createTokenResponse);
      }),
    );

    const result = await createNewToken({
      tokenData: createTokenRequestPayload,
      access_token: 'token-abc',
    });

    expect(capturedAuth).toBe('Bearer token-abc');
    expect(capturedBody).toEqual(createTokenRequestPayload);
    expect(result).toEqual(createTokenResponse.token_data);
  });

  // Test createNewToken maps 403 duplicate name error to friendly message
  it('createNewToken maps 403 to friendly error', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    server.use(
      http.post(`${API_BASE}/tokens/new`, () => {
        return HttpResponse.json(
          { error_message: 'Token name already exists for this project.' },
          { status: 403 },
        );
      }),
    );

    await expect(
      createNewToken({ tokenData: { token_name: 'dupe' }, access_token: 'token-abc' }),
    ).rejects.toMatchObject({ message: 'Token Name is invalid. Please try another one.' });

    consoleSpy.mockRestore();
  });

  // Test revokeToken sends DELETE with token name and returns success message
  it('revokeToken sends token payload and returns message', async () => {
    let capturedBody;
    const tokenToRevoke = tokensListResponse.tokens[0].token_name;

    server.use(
      http.delete(`${API_BASE}/tokens`, async (req) => {
        capturedBody = await req.request.json();
        return HttpResponse.json(revokeTokenResponse);
      }),
    );

    const result = await revokeToken({ tokenName: tokenToRevoke, access_token: 'token-abc' });

    expect(capturedBody).toEqual({ token_name: tokenToRevoke });
    expect(result).toBe(revokeTokenResponse.message);
  });

  // Test revokeToken throws error with backend message when deletion fails
  it('revokeToken throws with backend message when deletion fails', async () => {
    server.use(
      http.delete(`${API_BASE}/tokens`, () => {
        return HttpResponse.json(
          { error_message: 'Revocation failed: token still active in queue.' },
          { status: 500 },
        );
      }),
    );

    await expect(
      revokeToken({ tokenName: 'alpha', access_token: 'token-abc' }),
    ).rejects.toMatchObject({ message: expect.stringContaining('Revocation failed'), code: 500 });
  });
});
