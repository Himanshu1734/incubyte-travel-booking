import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as bookingApi from '../src/api/bookingApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { MyBookingsPage } from '../src/pages/MyBookingsPage.tsx';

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

const confirmedBooking = {
  id: 'b-1',
  bookingReference: 'BK-1111AA',
  userId: 'u-1',
  travelId: 't-1',
  seats: 2,
  unitPricePaise: 75000,
  totalPricePaise: 150000,
  status: 'CONFIRMED' as const,
  bookedAt: '2026-12-11T10:00:00.000Z',
  cancelledAt: null,
  travel: {
    id: 't-1',
    travelCode: 'GJ-101',
    name: 'Gujarat Express',
    category: 'Train',
    origin: 'Ahmedabad',
    destination: 'Mumbai',
    departureTime: '2028-01-15T06:00:00.000Z',
    arrivalTime: '2028-01-15T13:30:00.000Z',
  },
};

const cancelledBooking = {
  ...confirmedBooking,
  id: 'b-2',
  bookingReference: 'BK-2222BB',
  status: 'CANCELLED' as const,
  cancelledAt: '2026-12-11T11:00:00.000Z',
};

function renderBookings() {
  return render(
    <MemoryRouter initialEntries={['/my-bookings']}>
      <AuthProvider>
        <MyBookingsPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('MyBookingsPage & Cancellation Dialog', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders bookings, filters by status, and cancels a confirmed booking via confirmation dialog', async () => {
    vi.spyOn(bookingApi, 'getMyBookings').mockResolvedValue([confirmedBooking, cancelledBooking]);
    const cancelSpy = vi.spyOn(bookingApi, 'cancelBooking').mockResolvedValue({
      ...confirmedBooking,
      status: 'CANCELLED',
      cancelledAt: '2026-12-11T12:00:00.000Z',
    });

    const user = userEvent.setup();
    renderBookings();

    expect(await screen.findByText('BK-1111AA')).toBeInTheDocument();
    expect(screen.getByText('BK-2222BB')).toBeInTheDocument();

    // Filter to Cancelled only
    await user.click(screen.getByRole('button', { name: /^Cancelled$/i }));
    expect(screen.queryByText('BK-1111AA')).not.toBeInTheDocument();
    expect(screen.getByText('BK-2222BB')).toBeInTheDocument();

    // Back to All Bookings
    await user.click(screen.getByRole('button', { name: /All Bookings/i }));
    expect(screen.getByText('BK-1111AA')).toBeInTheDocument();

    // Open cancellation dialog
    await user.click(screen.getByRole('button', { name: /Cancel Booking/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Confirm cancellation
    await user.click(screen.getByRole('button', { name: /Confirm Cancellation/i }));

    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith('valid-token', 'b-1');
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/cancelled successfully/i);
  });

  it('displays empty state when user has no bookings', async () => {
    vi.spyOn(bookingApi, 'getMyBookings').mockResolvedValue([]);
    renderBookings();

    expect(await screen.findByText(/You have no bookings yet/i)).toBeInTheDocument();
  });
});
