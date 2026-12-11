import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';
import { AuthProvider } from '../src/context/AuthContext.tsx';

function renderWithRouter(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Travel Booking System Routing & Shell', () => {
  it('renders the home page with Travel Booking System heading and landmarks', () => {
    renderWithRouter('/');

    expect(
      screen.getByRole('heading', { name: /Your Next Journey Starts Here/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /dashboard to /login', () => {
    renderWithRouter('/dashboard');

    expect(screen.getByRole('heading', { name: /Sign In/i, level: 1 })).toBeInTheDocument();
  });

  it('renders the 404 Not Found page for unknown routes', () => {
    renderWithRouter('/unknown-route');

    expect(screen.getByRole('heading', { name: /Page not found/i, level: 1 })).toBeInTheDocument();
  });
});
