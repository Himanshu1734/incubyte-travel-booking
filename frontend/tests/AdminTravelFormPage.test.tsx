import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api/http.ts';
import * as travelApi from '../src/api/travelApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { AdminTravelFormPage } from '../src/pages/admin/AdminTravelFormPage.tsx';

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

describe('AdminTravelFormPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates fields, converts INR to paise, and submits new travel', async () => {
    const createSpy = vi.spyOn(travelApi, 'createTravel').mockResolvedValue({
      id: 't-new',
      travelCode: 'GJ-999',
      name: 'New Express',
      category: 'Train',
      origin: 'Ahmedabad',
      destination: 'Mumbai',
      departureTime: '2028-01-15T00:30:00.000Z',
      arrivalTime: '2028-01-15T07:30:00.000Z',
      pricePaise: 85000,
      totalSeats: 100,
      availableSeats: 100,
      createdAt: '',
      updatedAt: '',
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/travels/new']}>
        <AuthProvider>
          <Routes>
            <Route path="/admin/travels/new" element={<AdminTravelFormPage />} />
            <Route path="/admin/travels" element={<h1>Manage Travels</h1>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/Travel Code/i), 'GJ-999');
    await user.type(screen.getByLabelText(/Service Name/i), 'New Express');
    await user.type(screen.getByLabelText(/Origin City/i), 'Ahmedabad');
    await user.type(screen.getByLabelText(/Destination City/i), 'Mumbai');
    await user.type(screen.getByLabelText(/Departure \(IST\)/i), '2028-01-15T06:00');
    await user.type(screen.getByLabelText(/Arrival \(IST\)/i), '2028-01-15T13:00');
    await user.type(screen.getByLabelText(/Price per Seat \(INR\)/i), '850');
    await user.type(screen.getByLabelText(/Total Seats/i), '100');
    await user.type(screen.getByLabelText(/Available Seats/i), '100');

    await user.click(screen.getByRole('button', { name: /Create Travel/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith(
        'admin-token',
        expect.objectContaining({
          travelCode: 'GJ-999',
          pricePaise: 85000,
          totalSeats: 100,
          availableSeats: 100,
        }),
      );
    });
    expect(await screen.findByRole('heading', { name: 'Manage Travels' })).toBeInTheDocument();
  });

  it('prepopulates Edit form and surfaces INVENTORY_CONFLICT errors', async () => {
    vi.spyOn(travelApi, 'getTravelById').mockResolvedValue({
      id: 't-1',
      travelCode: 'GJ-101',
      name: 'Gujarat Express',
      category: 'Train',
      origin: 'Ahmedabad',
      destination: 'Mumbai',
      departureTime: '2028-01-15T00:30:00.000Z',
      arrivalTime: '2028-01-15T07:30:00.000Z',
      pricePaise: 75000,
      totalSeats: 100,
      availableSeats: 90,
      createdAt: '',
      updatedAt: '',
    });
    vi.spyOn(travelApi, 'updateTravel').mockRejectedValue(
      new ApiError(409, 'INVENTORY_CONFLICT', 'Available seats must equal total seats minus confirmed booked seats.'),
    );

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/travels/t-1/edit']}>
        <AuthProvider>
          <Routes>
            <Route path="/admin/travels/:id/edit" element={<AdminTravelFormPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByDisplayValue('GJ-101')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Save Changes/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/confirmed booked seats/i);
  });
});
