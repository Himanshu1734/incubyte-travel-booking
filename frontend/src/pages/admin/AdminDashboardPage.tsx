import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../../api/http.ts';
import { listTravels } from '../../api/travelApi.ts';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { Alert } from '../../components/Alert.tsx';
import { LoadingSpinner } from '../../components/LoadingSpinner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import type { TravelServiceItem } from '../../types/travel.ts';

export function AdminDashboardPage() {
  const { token, refreshSession } = useAuth();
  const [travels, setTravels] = useState<TravelServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    void listTravels(token)
      .then((items) => {
        if (!cancelled) {
          setTravels(items);
        }
      })
      .catch(async (err) => {
        if (err instanceof ApiError && err.status === 401) {
          await refreshSession();
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load upcoming services.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, refreshSession]);

  const totalServices = travels.length;
  const busCount = travels.filter((t) => t.category === 'Bus').length;
  const trainCount = travels.filter((t) => t.category === 'Train').length;
  const flightCount = travels.filter((t) => t.category === 'Flight').length;
  const totalAvailableSeats = travels.reduce((sum, t) => sum + t.availableSeats, 0);
  const soldOutCount = travels.filter((t) => t.availableSeats === 0).length;

  return (
    <AdminLayout>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Upcoming-Service Statistics
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Admin Overview
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live summary derived from upcoming travel services.
            </p>
          </div>
          <Link
            to="/admin/travels/new"
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            + Add New Travel
          </Link>
        </div>

        {error && (
          <div className="mt-5">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[25vh] items-center justify-center">
            <LoadingSpinner label="Loading admin statistics..." />
          </div>
        ) : (
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Upcoming Travel Services
              </dt>
              <dd data-testid="stat-total" className="mt-1 text-2xl font-bold text-slate-900">
                {totalServices}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Available Seats
              </dt>
              <dd data-testid="stat-seats" className="mt-1 text-2xl font-bold text-teal-700">
                {totalAvailableSeats}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Sold-Out Upcoming Services
              </dt>
              <dd data-testid="stat-soldout" className="mt-1 text-2xl font-bold text-rose-600">
                {soldOutCount}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Upcoming Buses
              </dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{busCount}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Upcoming Trains
              </dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{trainCount}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Upcoming Flights
              </dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">{flightCount}</dd>
            </div>
          </dl>
        )}
      </div>
    </AdminLayout>
  );
}
