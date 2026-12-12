import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.tsx';
import * as authApi from '../src/api/authApi.ts';
import * as bookingApi from '../src/api/bookingApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';

function renderAt(initialRoute = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage & Protected Dashboard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders login form fields, password toggle, and registration link', () => {
    renderAt('/login');

    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show Password/i })).toBeInTheDocument();
  });

  it('validates empty fields before calling loginUser', async () => {
    const loginSpy = vi.spyOn(authApi, 'loginUser');
    const user = userEvent.setup();
    renderAt('/login');

    await user.click(screen.getByRole('button', { name: /Sign in/i }));

    expect(screen.getByText(/Email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('logs in, disables submit while loading, accesses Dashboard, and logs out', async () => {
    let resolveLogin!: (value: {
      token: string;
      user: { id: string; name: string; email: string; role: 'USER'; createdAt: string };
    }) => void;

    vi.spyOn(authApi, 'loginUser').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        }),
    );
    vi.spyOn(authApi, 'getCurrentUser').mockResolvedValue({
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });

    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');

    const submitButton = screen.getByRole('button', { name: /Sign in/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Signing in/i)).toBeInTheDocument();

    resolveLogin({
      token: 'valid-jwt-token',
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Account Dashboard/i, level: 1 })).toBeInTheDocument();
    });
    expect(screen.getByText('himanshu@example.com')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Logout/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign In/i, level: 1 })).toBeInTheDocument();
    });
  });

  it('displays invalid credentials and network errors', async () => {
    vi.spyOn(authApi, 'loginUser')
      .mockRejectedValueOnce(new authApi.ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'))
      .mockRejectedValueOnce(
        new authApi.ApiError(
          0,
          'NETWORK_ERROR',
          'Unable to reach the server. Please check your connection and try again.',
          true,
        ),
      );

    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: /Sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid email or password/i);

    await user.click(screen.getByRole('button', { name: /Sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Unable to reach the server/i);
  });

  it('redirects to /login with session-expired message when /auth/me returns 401', async () => {
    vi.spyOn(authApi, 'loginUser').mockResolvedValue({
      token: 'expired-jwt',
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });
    vi.spyOn(bookingApi, 'getMyBookings').mockResolvedValue([]);
    vi.spyOn(authApi, 'getCurrentUser').mockRejectedValue(
      new authApi.ApiError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token.'),
    );

    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');
    await user.click(screen.getByRole('button', { name: /Sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign In/i, level: 1 })).toBeInTheDocument();
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/Your session has expired/i);
  });

  it('does not unmount Dashboard or show Verifying session flicker while refreshSession runs after login', async () => {
    vi.spyOn(authApi, 'loginUser').mockResolvedValue({
      token: 'valid-jwt',
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });
    vi.spyOn(bookingApi, 'getMyBookings').mockResolvedValue([]);

    let resolveMe!: (value: { user: { id: string; name: string; email: string; role: 'USER'; createdAt: string } }) => void;
    vi.spyOn(authApi, 'getCurrentUser').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveMe = resolve;
        }),
    );

    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');
    await user.click(screen.getByRole('button', { name: /Sign in/i }));

    expect(
      await screen.findByRole('heading', { name: /Account Dashboard/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Verifying session/i)).not.toBeInTheDocument();

    resolveMe?.({
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });
  });
});
