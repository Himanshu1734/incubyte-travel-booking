import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AdminRoute } from '../src/components/AdminRoute.tsx';
import { Navbar } from '../src/components/Navbar.tsx';
import { AuthProvider, useAuth } from '../src/context/AuthContext.tsx';

vi.mock('../src/context/AuthContext.tsx', async () => {
  const actual = await vi.importActual<typeof import('../src/context/AuthContext.tsx')>(
    '../src/context/AuthContext.tsx',
  );
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

const mockedUseAuth = vi.mocked(useAuth);

function renderAdminRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/login" element={<h1>Sign In</h1>} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <h1>Admin Area</h1>
              </AdminRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('AdminRoute & Admin Navigation', () => {
  it('redirects unauthenticated users to /login', () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      sessionMessage: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
      clearSessionMessage: vi.fn(),
    });

    renderAdminRoute();
    expect(screen.getByRole('heading', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('shows Access Denied for authenticated USER and hides Admin nav link', () => {
    mockedUseAuth.mockReturnValue({
      user: { id: 'u-1', name: 'Regular User', email: 'u@example.com', role: 'USER', createdAt: '' },
      token: 'user-token',
      isAuthenticated: true,
      isLoading: false,
      sessionMessage: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
      clearSessionMessage: vi.fn(),
    });

    renderAdminRoute();
    expect(screen.getByRole('alert')).toHaveTextContent(/Access Denied/i);
    expect(screen.queryByRole('link', { name: /^Admin$/i })).not.toBeInTheDocument();
  });

  it('renders admin content and Admin nav link for ADMIN users', () => {
    mockedUseAuth.mockReturnValue({
      user: { id: 'a-1', name: 'Admin User', email: 'a@example.com', role: 'ADMIN', createdAt: '' },
      token: 'admin-token',
      isAuthenticated: true,
      isLoading: false,
      sessionMessage: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
      clearSessionMessage: vi.fn(),
    });

    renderAdminRoute();
    expect(screen.getByRole('heading', { name: 'Admin Area' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Admin$/i })).toHaveAttribute('href', '/admin');
  });
});
