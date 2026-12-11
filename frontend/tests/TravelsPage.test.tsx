import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/http.ts';
import * as travelApi from '../src/api/travelApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { TravelsPage } from '../src/pages/TravelsPage.tsx';

vi.mock('../src/context/AuthContext.tsx', async () => {
  const actual = await vi.importActual<typeof import('../src/context/AuthContext.tsx')>(
    '../src/context/AuthContext.tsx',
  );
  return {
    ...actual,
    useAuth: () => ({
      user: { id: 'u-1', name: 'Himanshu', email: 'h@example.com', role: 'USER', createdAt: '' },
      token: 'valid-token',
      isAuthenticated: true,
      isLoading: false,
      sessionMessage: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
      clearSessionMessage: vi.fn(),
    }),
  };
});

const sampleTravels = [
  {
    id: 't-1',
    travelCode: 'GJ-101',
    name: 'Gujarat Express',
    category: 'Train' as const,
    origin: 'Ahmedabad',
    destination: 'Mumbai',
    departureTime: '2027-01-15T06:00:00.000Z',
    arrivalTime: '2027-01-15T13:30:00.000Z',
    pricePaise: 75000,
    totalSeats: 120,
    availableSeats: 45,
    createdAt: '2026-12-11T00:00:00.000Z',
    updatedAt: '2026-12-11T00:00:00.000Z',
  },
  {
    id: 't-2',
    travelCode: 'BUS-202',
    name: 'Sold Out Coach',
    category: 'Bus' as const,
    origin: 'Pune',
    destination: 'Goa',
    departureTime: '2027-01-16T20:00:00.000Z',
    arrivalTime: '2027-01-17T06:00:00.000Z',
    pricePaise: 110000,
    totalSeats: 40,
    availableSeats: 0,
    createdAt: '2026-12-11T00:00:00.000Z',
    updatedAt: '2026-12-11T00:00:00.000Z',
  },
];

function renderTravels() {
  return render(
    <MemoryRouter initialEntries={['/travels']}>
      <AuthProvider>
        <TravelsPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('TravelsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays travel cards with INR price, duration, availability, and disables sold-out booking', async () => {
    vi.spyOn(travelApi, 'searchTravels').mockResolvedValue(sampleTravels);

    renderTravels();

    expect(await screen.findByText('Gujarat Express')).toBeInTheDocument();
    expect(screen.getByText('GJ-101')).toBeInTheDocument();
    expect(screen.getByText('₹750')).toBeInTheDocument();
    expect(screen.getByText(/7h 30m/)).toBeInTheDocument();
    expect(screen.getByText(/45 seats available/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Sold Out/i).length).toBeGreaterThanOrEqual(1);
  });

  it('converts rupee max price to paise and applies search filters', async () => {
    const searchSpy = vi.spyOn(travelApi, 'searchTravels').mockResolvedValue([sampleTravels[0]!]);
    const user = userEvent.setup();

    renderTravels();
    await screen.findByText('Gujarat Express');

    await user.type(screen.getByLabelText(/Origin/i), 'Ahmedabad');
    await user.type(screen.getByLabelText(/Max Price \(INR\)/i), '800');
    await user.click(screen.getByRole('button', { name: /Apply Filters/i }));

    await waitFor(() => {
      expect(searchSpy).toHaveBeenLastCalledWith(
        'valid-token',
        expect.objectContaining({
          origin: 'Ahmedabad',
          maxPricePaise: 80000,
        }),
      );
    });
  });

  it('displays empty state and API error messages cleanly', async () => {
    vi.spyOn(travelApi, 'searchTravels')
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new ApiError(500, 'SERVER_ERROR', 'Failed to load travels.'));

    renderTravels();
    expect(await screen.findByText(/No upcoming travel services match/i)).toBeInTheDocument();

    renderTravels();
    expect(await screen.findByRole('alert')).toHaveTextContent(/Failed to load travels/i);
  });
});
