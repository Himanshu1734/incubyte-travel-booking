import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getCurrentUser, loginUser, registerUser } from '../src/api/authApi.ts';

describe('authApi client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends POST /register and returns created user', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          user: {
            id: 'u-1',
            name: 'Himanshu Dave',
            email: 'himanshu@example.com',
            createdAt: '2026-12-11T00:00:00.000Z',
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await registerUser({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(result.user.email).toBe('himanshu@example.com');
  });

  it('sends POST /login and returns token and user', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          token: 'jwt-token',
          user: {
            id: 'u-1',
            name: 'Himanshu Dave',
            email: 'himanshu@example.com',
            createdAt: '2026-12-11T00:00:00.000Z',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await loginUser({
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });

    expect(result.token).toBe('jwt-token');
    expect(result.user.id).toBe('u-1');
  });

  it('sends Bearer token on GET /me and throws structured ApiError on 401', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { code: 'UNAUTHORIZED', message: 'Invalid or expired authentication token.' },
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(getCurrentUser('expired-token')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      code: 'UNAUTHORIZED',
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/me',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer expired-token',
        }),
      }),
    );
  });

  it('wraps network failures in ApiError with NETWORK_ERROR code', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(
      loginUser({ email: 'himanshu@example.com', password: 'StrongPassword123' }),
    ).rejects.toBeInstanceOf(ApiError);

    await expect(
      loginUser({ email: 'himanshu@example.com', password: 'StrongPassword123' }),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      isNetworkError: true,
    });
  });
});
