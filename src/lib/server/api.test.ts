import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the env module
vi.mock('$env/static/private', () => ({
  EQP_API_URL: 'http://localhost:3000',
}));

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('createApiClient', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  async function getClient() {
    const { createApiClient } = await import('./api');
    return createApiClient('test-jwt-token');
  }

  it('get() calls fetch with correct URL and Authorization header', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: { id: '123' }, error: null }),
    });

    const api = await getClient();
    await api.get('/v1/profile');

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/v1/profile',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-jwt-token',
        }),
      }),
    );
  });

  it('post() calls fetch with correct URL, method, headers, and body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: { id: '456' }, error: null }),
    });

    const api = await getClient();
    await api.post('/v1/permits', { jurisdiction_code: 'MT' });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/v1/permits',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-jwt-token',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ jurisdiction_code: 'MT' }),
      }),
    );
  });

  it('patch() calls fetch with correct URL, method, headers, and body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ data: { updated: true }, error: null }),
    });

    const api = await getClient();
    await api.patch('/v1/profile', { full_name: 'Updated' });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/v1/profile',
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-jwt-token',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ full_name: 'Updated' }),
      }),
    );
  });

  it('throws ApiError when response is not ok', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: () =>
        Promise.resolve({
          data: null,
          error: { code: 'unauthorized', message: 'Invalid token' },
          meta: { request_id: 'req-123' },
        }),
    });

    const { ApiError } = await import('./api');
    const api = await getClient();

    await expect(api.get('/v1/profile')).rejects.toThrow(ApiError);

    try {
      await api.get('/v1/profile');
    } catch (err) {
      // Already thrown above — this block is for type checking only
    }
  });
});
