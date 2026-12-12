import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../api/bookingApi.ts';
import { ApiError } from '../api/http.ts';
import { Alert } from '../components/Alert.tsx';
import { Button } from '../components/Button.tsx';
import { LoadingSpinner } from '../components/LoadingSpinner.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { BookingItem } from '../types/travel.ts';
import { formatDateTimeIst, formatInrFromPaise } from '../utils/formatters.ts';

type StatusFilter = 'ALL' | 'CONFIRMED' | 'CANCELLED';

export function MyBookingsPage() {
  const { token, refreshSession } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('ALL');

  const [pendingCancel, setPendingCancel] = useState<BookingItem | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const items = await getMyBookings(token);
      setBookings(items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [token, refreshSession]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function handleConfirmCancel() {
    if (!token || !pendingCancel || cancellingId) return;
    setCancellingId(pendingCancel.id);
    setError(null);
    setSuccessMessage(null);
    try {
      const updated = await cancelBooking(token, pendingCancel.id);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setSuccessMessage(`Booking ${updated.bookingReference} cancelled successfully.`);
      setPendingCancel(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to cancel booking.');
      setPendingCancel(null);
    } finally {
      setCancellingId(null);
    }
  }

  const filtered = bookings.filter((b) => (filter === 'ALL' ? true : b.status === filter));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Booking History
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Bookings
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['ALL', 'All Bookings'],
              ['CONFIRMED', 'Confirmed'],
              ['CANCELLED', 'Cancelled'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {successMessage && (
        <div className="mb-6">
          <Alert variant="success">{successMessage}</Alert>
        </div>
      )}

      {error && (
        <div className="mb-6">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <LoadingSpinner label="Loading your bookings..." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bookings.length === 0 ? 'You have no bookings yet.' : 'No bookings match this filter.'}
          </p>
          <Link
            to="/travels"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore Travels
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const isConfirmed = booking.status === 'CONFIRMED';
            const isFuture = Date.parse(booking.travel.departureTime) > Date.now();
            const canCancel = isConfirmed && isFuture;

            return (
              <article
                key={booking.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {booking.bookingReference}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isConfirmed
                            ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {booking.travel.name}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {booking.travel.origin} → {booking.travel.destination} ·{' '}
                      {booking.travel.category}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">
                      {formatInrFromPaise(booking.totalPricePaise)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {booking.seats} seat{booking.seats === 1 ? '' : 's'} ×{' '}
                      {formatInrFromPaise(booking.unitPricePaise)}
                    </p>
                    {booking.seatNumbers && booking.seatNumbers.length > 0 && (
                      <p className="mt-0.5 font-mono text-xs font-semibold text-teal-700">
                        Seats: {booking.seatNumbers.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
                  <div className="space-y-1">
                    <p>Departure: {formatDateTimeIst(booking.travel.departureTime)}</p>
                    <p>Booked: {formatDateTimeIst(booking.bookedAt)}</p>
                    {booking.cancelledAt && (
                      <p>Cancelled: {formatDateTimeIst(booking.cancelledAt)}</p>
                    )}
                  </div>

                  {canCancel && (
                    <Button
                      variant="outline"
                      onClick={() => setPendingCancel(booking)}
                      disabled={cancellingId === booking.id}
                    >
                      Cancel Booking
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="cancel-dialog-title" className="text-lg font-bold text-slate-900">
              Cancel Booking {pendingCancel.bookingReference}?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This will mark your booking for <strong>{pendingCancel.travel.name}</strong> as
              CANCELLED and restore {pendingCancel.seats} seat
              {pendingCancel.seats === 1 ? '' : 's'} to inventory.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setPendingCancel(null)}
                disabled={Boolean(cancellingId)}
              >
                Keep Booking
              </Button>
              <Button
                variant="primary"
                isLoading={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
              >
                {cancellingId ? 'Cancelling...' : 'Confirm Cancellation'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
