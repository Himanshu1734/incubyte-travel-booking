import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as travelApi from '../src/api/travelApi.ts';
import { AuthProvider } from '../src/context/AuthContext.tsx';
import { AdminDashboardPage } from '../src/pages/admin/AdminDashboardPage.tsx';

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

describe('AdminDashboardPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calculates and displays real upcoming-service statistics', async () => {
    vi.spyOn(travelApi, 'listTravels').mockResolvedValue([
      {
        id: '1',
        travelCode: 'BUS-1',
        name: 'Bus One',
        category: 'Bus',
        origin: 'Ahmedabad',
        destination: 'Surat',
        departureTime: '2027-01-10T06:00:00.000Z',
        arrivalTime: '2027-01-10T10:00:00.000Z',
        pricePaise: 50000,
        totalSeats: 40,
        availableSeats: 25,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: '2',
        travelCode: 'TRN-1',
        name: 'Train One',
        category: 'Train',
        origin: 'Ahmedabad',
        destination: 'Mumbai',
        departureTime: '2027-01-11T06:00:00.000Z',
        arrivalTime: '2027-01-11T13:00:00.000Z',
        pricePaise: 75000,
        totalSeats: 100,
        availableSeats: 0,
        createdAt: '',
        updatedAt: '',
      },
      {
        id: '3',
        travelCode: 'FLT-1',
        name: 'Flight One',
        category: 'Flight',
        origin: 'Delhi',
        destination: 'Goa',
        departureTime: '2027-01-12T06:00:00.000Z',
        arrivalTime: '2027-01-12T08:30:00.000Z',
        pricePaise: 420000,
        totalSeats: 180,
        availableSeats: 50,
        createdAt: '',
        updatedAt: '',
      },
    ]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminDashboardPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: /Admin Overview/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Upcoming Travel Services/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('stat-total')).toHaveTextContent('3');
    expect(screen.getByTestId('stat-seats')).toHaveTextContent('75');
    expect(screen.getByTestId('stat-soldout')).toHaveTextContent('1');
  });
});
