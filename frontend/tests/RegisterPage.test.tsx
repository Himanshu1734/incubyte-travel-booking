import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.tsx';
import * as authApi from '../src/api/authApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';

function renderRegisterPage() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('RegisterPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all required registration fields, password toggles, and login link', () => {
    renderRegisterPage();

    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Confirm password$/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create account/i })).toBeInTheDocument();
    const signInLinks = screen.getAllByRole('link', { name: /Sign in/i });
    expect(signInLinks.length).toBeGreaterThanOrEqual(1);
    expect(signInLinks[0]).toHaveAttribute('href', '/login');
  });

  it('validates required fields and password confirmation mismatch before calling API', async () => {
    const registerSpy = vi.spyOn(authApi, 'registerUser');
    const user = userEvent.setup();
    renderRegisterPage();

    await user.click(screen.getByRole('button', { name: /Create account/i }));
    expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
    expect(registerSpy).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Full name/i), 'Himanshu Dave');
    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');
    await user.type(screen.getByLabelText(/^Confirm password$/i), 'DifferentPassword123');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(registerSpy).not.toHaveBeenCalled();
  });

  it('submits valid registration, disables button while loading, and redirects to /login', async () => {
    let resolveRequest!: (value: {
      user: { id: string; name: string; email: string; role: 'USER'; createdAt: string };
    }) => void;
    vi.spyOn(authApi, 'registerUser').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const user = userEvent.setup();
    renderRegisterPage();

    await user.type(screen.getByLabelText(/Full name/i), 'Himanshu Dave');
    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');
    await user.type(screen.getByLabelText(/^Confirm password$/i), 'StrongPassword123');

    const submitButton = screen.getByRole('button', { name: /Create account/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Creating account/i)).toBeInTheDocument();

    resolveRequest({
      user: {
        id: 'u-1',
        name: 'Himanshu Dave',
        email: 'himanshu@example.com',
        role: 'USER',
        createdAt: '2026-12-11T00:00:00.000Z',
      },
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Sign In/i, level: 1 })).toBeInTheDocument();
    });
  });

  it('displays server-side duplicate email error', async () => {
    vi.spyOn(authApi, 'registerUser').mockRejectedValue(
      new authApi.ApiError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists.'),
    );

    const user = userEvent.setup();
    renderRegisterPage();

    await user.type(screen.getByLabelText(/Full name/i), 'Himanshu Dave');
    await user.type(screen.getByLabelText(/Email address/i), 'himanshu@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'StrongPassword123');
    await user.type(screen.getByLabelText(/^Confirm password$/i), 'StrongPassword123');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /An account with this email already exists/i,
    );
  });
});
