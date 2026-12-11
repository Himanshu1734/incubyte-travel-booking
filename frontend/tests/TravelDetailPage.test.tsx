import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as bookingApi from '../src/api/bookingApi.ts';
import { ApiError } from '../src/api/http.ts';
import * as travelApi from '../src/api/travelApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { TravelDetailPage } from '../src/pages/TravelDetailPage.tsx';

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

const sampleTravel = {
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
  availableSeats: 3,
  createdAt: '2026-12-11T00:00:00.000Z',
  updatedAt: '2026-12-11T00:00:00.000Z',
};

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={['/travels/t-1']}>
      <AuthProvider>
        <Routes>
          <Route path="/travels/:id" element={<TravelDetailPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('TravelDetailPage & Booking Confirmation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates live total price with seat selector and renders booking confirmation on success', async () => {
    vi.spyOn(travelApi, 'getTravelById').mockResolvedValue(sampleTravel);
    vi.spyOn(bookingApi, 'bookTravel').mockResolvedValue({
      id: 'b-1',
      bookingReference: 'BK-9988AA',
      userId: 'u-1',
      travelId: 't-1',
      seats: 2,
      unitPricePaise: 75000,
      totalPricePaise: 150000,
      status: 'CONFIRMED',
      bookedAt: '2026-12-11T10:00:00.000Z',
      cancelledAt: null,
      travel: {
        id: 't-1',
        travelCode: 'GJ-101',
        name: 'Gujarat Express',
        category: 'Train',
        origin: 'Ahmedabad',
        destination: 'Mumbai',
        departureTime: '2027-01-15T06:00:00.000Z',
        arrivalTime: '2027-01-15T13:30:00.000Z',
      },
    });

    const user = userEvent.setup();
    renderDetail();

    expect(await screen.findByRole('heading', { name: 'Gujarat Express' })).toBeInTheDocument();
    expect(screen.getByText('₹750')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Increase seats/i }));
    expect(screen.getByText('₹1,500')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/Booking Confirmed/i)).toBeInTheDocument();
    });
    expect(screen.getByText('BK-9988AA')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Bookings/i })).toHaveAttribute(
      'href',
      '/my-bookings',
    );
  });

  it('displays insufficient seats error when booking fails with 409', async () => {
    vi.spyOn(travelApi, 'getTravelById').mockResolvedValue(sampleTravel);
    vi.spyOn(bookingApi, 'bookTravel').mockRejectedValue(
      new ApiError(409, 'INSUFFICIENT_SEATS', 'Not enough seats available for this travel service.'),
    );

    const user = userEvent.setup();
    renderDetail();
    await screen.findByRole('heading', { name: 'Gujarat Express' });

    await user.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Not enough seats available/i);
  });
});
