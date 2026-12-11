import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ApiError } from '../../api/http.ts';
import { addTravelSeats, deleteTravel, searchTravels } from '../../api/travelApi.ts';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { Alert } from '../../components/Alert.tsx';
import { Button } from '../../components/Button.tsx';
import { LoadingSpinner } from '../../components/LoadingSpinner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import type { TravelCategory, TravelServiceItem } from '../../types/travel.ts';
import { formatDateTimeIst, formatInrFromPaise } from '../../utils/formatters.ts';

export function AdminTravelsPage() {
  const { token, refreshSession } = useAuth();
  const location = useLocation();
  const navState = (location.state as { successMessage?: string } | null) ?? null;

  const [travels, setTravels] = useState<TravelServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    navState?.successMessage ?? null,
  );

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TravelCategory | ''>('');

  const [addSeatsTarget, setAddSeatsTarget] = useState<TravelServiceItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');
  const [submittingSeats, setSubmittingSeats] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<TravelServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTravels = useCallback(
    async (nameFilter?: string, catFilter?: TravelCategory | '') => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const items = await searchTravels(token, {
          name: nameFilter?.trim() || undefined,
          category: catFilter || undefined,
        });
        setTravels(items);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          await refreshSession();
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load travel services.');
      } finally {
        setLoading(false);
      }
    },
    [token, refreshSession],
  );

  useEffect(() => {
    void loadTravels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadTravels(query, category);
  }

  function handleClear() {
    setQuery('');
    setCategory('');
    void loadTravels('', '');
  }

  async function handleConfirmAddSeats() {
    if (!token || !addSeatsTarget || submittingSeats) return;
    const parsed = Number(seatsToAdd);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setError('Additional seats must be a positive whole number.');
      return;
    }

    setSubmittingSeats(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await addTravelSeats(token, addSeatsTarget.id, parsed);
      setTravels((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setSuccessMessage(`Added ${parsed} seats to ${updated.name}.`);
      setAddSeatsTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to add seats.');
      setAddSeatsTarget(null);
    } finally {
      setSubmittingSeats(false);
    }
  }

  async function handleConfirmDelete() {
    if (!token || !deleteTarget || deleting) return;
    setDeleting(true);
    setError(null);
    setSuccessMessage(null);
    try {
      await deleteTravel(token, deleteTarget.id);
      setTravels((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setSuccessMessage(`Deleted ${deleteTarget.name} (${deleteTarget.travelCode}).`);
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to delete travel service.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const parsedAddSeats = Number(seatsToAdd);
  const validAddSeats = Number.isInteger(parsedAddSeats) && parsedAddSeats >= 1 ? parsedAddSeats : 0;

  return (
    <AdminLayout>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Upcoming Services Inventory
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Manage Travels
            </h1>
          </div>
          <Link
            to="/admin/travels/new"
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            + Add New Travel
          </Link>
        </div>

        <form onSubmit={handleSearch} className="mt-5 flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="admin-search" className="block text-xs font-medium text-slate-700">
              Search by Name
            </label>
            <input
              id="admin-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Gujarat Express"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="admin-cat" className="block text-xs font-medium text-slate-700">
              Category
            </label>
            <select
              id="admin-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as TravelCategory | '')}
              className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="Bus">Bus</option>
              <option value="Train">Train</option>
              <option value="Flight">Flight</option>
            </select>
          </div>
          <Button type="submit" variant="secondary">
            Filter
          </Button>
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear
          </Button>
        </form>

        {successMessage && (
          <div className="mt-5">
            <Alert variant="success">{successMessage}</Alert>
          </div>
        )}

        {error && (
          <div className="mt-5">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <p className="mt-4 text-xs font-medium text-slate-500">
          Showing {travels.length} upcoming service{travels.length === 1 ? '' : 's'}
        </p>

        {loading ? (
          <div className="flex min-h-[25vh] items-center justify-center">
            <LoadingSpinner label="Loading travels..." />
          </div>
        ) : travels.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
            No upcoming travel services found.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 pr-4">Route</th>
                  <th className="py-3 pr-4">Departure</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Seats</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {travels.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">{t.name}</p>
                      <p className="font-mono text-xs text-slate-500">
                        {t.travelCode} · {t.category}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {t.origin} → {t.destination}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatDateTimeIst(t.departureTime)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {formatInrFromPaise(t.pricePaise)}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      <span className="font-semibold text-slate-900">{t.availableSeats}</span> /{' '}
                      {t.totalSeats}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/travels/${t.id}/edit`}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </Link>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSeatsToAdd('10');
                            setAddSeatsTarget(t);
                          }}
                        >
                          Add Seats
                        </Button>
                        <Button variant="outline" onClick={() => setDeleteTarget(t)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {addSeatsTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Add Seats · {addSeatsTarget.name}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Current: {addSeatsTarget.availableSeats} available / {addSeatsTarget.totalSeats} total
            </p>
            <div className="mt-4">
              <label
                htmlFor="add-seats-input"
                className="block text-xs font-medium text-slate-700"
              >
                Additional Seats
              </label>
              <input
                id="add-seats-input"
                type="number"
                min="1"
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <p className="mt-2 text-xs text-teal-700">
                Projected: {addSeatsTarget.availableSeats + validAddSeats} available /{' '}
                {addSeatsTarget.totalSeats + validAddSeats} total
              </p>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setAddSeatsTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                isLoading={submittingSeats}
                onClick={handleConfirmAddSeats}
              >
                Confirm Add Seats
              </Button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Delete {deleteTarget.name} ({deleteTarget.travelCode})?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This permanently removes the travel service if no booking records exist.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="primary" isLoading={deleting} onClick={handleConfirmDelete}>
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
