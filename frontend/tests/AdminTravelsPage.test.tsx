import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/http.ts';
import * as travelApi from '../src/api/travelApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { AdminTravelsPage } from '../src/pages/admin/AdminTravelsPage.tsx';

vi.mock('../src/context/AuthContext.tsx', async () => {
  const actual = await vi.importActual<typeof import('../src/context/AuthContext.tsx')>(
    '../src/context/AuthContext.tsx',
  );
  return {
    ...actual,
    useAuth: () => ({
      user: { id: 'a-1', name: 'Admin', email: 'a@example.com', role: 'ADMIN', createdAt: '' },
      token: 'admin-token',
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
  totalSeats: 100,
  availableSeats: 40,
  createdAt: '',
  updatedAt: '',
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/admin/travels']}>
      <AuthProvider>
        <AdminTravelsPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('AdminTravelsPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('adds seats via Add Seats dialog and updates inventory', async () => {
    vi.spyOn(travelApi, 'searchTravels').mockResolvedValue([sampleTravel]);
    const addSpy = vi.spyOn(travelApi, 'addTravelSeats').mockResolvedValue({
      ...sampleTravel,
      totalSeats: 120,
      availableSeats: 60,
    });

    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('Gujarat Express')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add Seats/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const input = screen.getByLabelText(/Additional Seats/i);
    await user.clear(input);
    await user.type(input, '20');
    await user.click(screen.getByRole('button', { name: /Confirm Add Seats/i }));

    await waitFor(() => {
      expect(addSpy).toHaveBeenCalledWith('admin-token', 't-1', 20);
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/Added 20 seats/i);
  });

  it('handles TRAVEL_HAS_BOOKINGS conflict on delete without removing the travel row', async () => {
    vi.spyOn(travelApi, 'searchTravels').mockResolvedValue([sampleTravel]);
    vi.spyOn(travelApi, 'deleteTravel').mockRejectedValue(
      new ApiError(
        409,
        'TRAVEL_HAS_BOOKINGS',
        'Cannot delete a travel service that has existing booking records.',
      ),
    );

    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('Gujarat Express')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Delete$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    expect(await screen.findByText(/existing booking records/i)).toBeInTheDocument();
    expect(screen.getByText('Gujarat Express')).toBeInTheDocument();
  });

  it('deletes an eligible travel service and removes it from the list', async () => {
    vi.spyOn(travelApi, 'searchTravels').mockResolvedValue([sampleTravel]);
    const deleteSpy = vi.spyOn(travelApi, 'deleteTravel').mockResolvedValue(undefined);

    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('Gujarat Express')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Delete$/i }));
    await user.click(screen.getByRole('button', { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('admin-token', 't-1');
    });
    expect(await screen.findByText(/Deleted Gujarat Express/i)).toBeInTheDocument();
    expect(screen.queryByText('Gujarat Express')).not.toBeInTheDocument();
  });
});
