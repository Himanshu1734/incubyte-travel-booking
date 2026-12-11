import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';
import { AuthProvider } from '../src/context/AuthContext.tsx';

function LocationEcho() {
  const loc = useLocation();
  return <div data-testid="location-echo">{`${loc.pathname}${loc.search}`}</div>;
}

describe('TripVista HomePage Experience', () => {
  it('displays TripVista branding, hero headline, and swaps origin and destination', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getAllByText(/TripVista/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole('heading', { name: /Your Next Journey Starts Here/i, level: 1 }),
    ).toBeInTheDocument();

    const originInput = screen.getByLabelText(/Origin City/i) as HTMLInputElement;
    const destInput = screen.getByLabelText(/Destination City/i) as HTMLInputElement;

    await user.type(originInput, 'Ahmedabad');
    await user.type(destInput, 'Mumbai');
    await user.click(screen.getByRole('button', { name: /Swap origin and destination/i }));

    expect(originInput.value).toBe('Mumbai');
    expect(destInput.value).toBe('Ahmedabad');
  });

  it('navigates to destination search when clicking a Popular Destination card', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/travels" element={<LocationEcho />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('link', { name: /Explore Goa/i }));
    expect(screen.getByTestId('location-echo')).toHaveTextContent('/travels?destination=Goa');
  });
});
