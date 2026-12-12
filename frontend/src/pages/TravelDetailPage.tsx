import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookTravel, getTravelSeats } from '../api/bookingApi.ts';
import { ApiError } from '../api/http.ts';
import { getTravelById } from '../api/travelApi.ts';
import { Alert } from '../components/Alert.tsx';
import { Button } from '../components/Button.tsx';
import { LoadingSpinner } from '../components/LoadingSpinner.tsx';
import { SeatMap } from '../components/SeatMap.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { BookingItem, TravelServiceItem } from '../types/travel.ts';
import { formatDateTimeIst, formatDuration, formatInrFromPaise } from '../utils/formatters.ts';

export function TravelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, refreshSession } = useAuth();

  const [travel, setTravel] = useState<TravelServiceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [seats, setSeats] = useState(1);
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  useEffect(() => {
    if (!token || !id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    void getTravelById(token, id)
      .then((item) => {
        if (!cancelled) {
          setTravel(item);
        }
      })
      .catch(async (err) => {
        if (err instanceof ApiError && err.status === 401) {
          await refreshSession();
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load travel details.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    void getTravelSeats(token, id)
      .then((seatInfo) => {
        if (!cancelled && seatInfo?.bookedSeats) {
          setBookedSeats(seatInfo.bookedSeats);
        }
      })
      .catch(() => {
        // Gracefully fall back if seat map endpoint is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [token, id, refreshSession]);

  function handleToggleSeat(seatNumber: string) {
    setSelectedSeats((prev) => {
      const next = prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber];
      if (next.length > 0) {
        setSeats(next.length);
      }
      return next;
    });
  }

  async function handleBook() {
    if (!token || !travel || submitting) return;
    setSubmitting(true);
    setBookingError(null);
    try {
      const booking = await bookTravel(
        token,
        travel.id,
        seats,
        selectedSeats.length > 0 ? selectedSeats : undefined,
      );
      setConfirmedBooking(booking);
      setBookedSeats((prev) => [...prev, ...(booking.seatNumbers ?? [])]);
      setSelectedSeats([]);
      setTravel((prev) =>
        prev ? { ...prev, availableSeats: Math.max(0, prev.availableSeats - seats) } : prev,
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setBookingError(err instanceof Error ? err.message : 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoadingSpinner label="Loading travel details..." />
      </div>
    );
  }

  if (error || !travel) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Alert variant="error">{error ?? 'Travel service not found.'}</Alert>
        <Link to="/travels" className="mt-4 inline-block text-sm font-semibold text-teal-700">
          ← Back to Explore Travels
        </Link>
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            Booking Confirmed
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            {confirmedBooking.travel.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reference:{' '}
            <span className="font-mono font-bold text-slate-900">
              {confirmedBooking.bookingReference}
            </span>
          </p>

          <dl className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Route</dt>
              <dd className="font-semibold text-slate-900">
                {confirmedBooking.travel.origin} → {confirmedBooking.travel.destination}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Departure</dt>
              <dd className="font-semibold text-slate-900">
                {formatDateTimeIst(confirmedBooking.travel.departureTime)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Seats Booked</dt>
              <dd className="font-semibold text-slate-900">
                {confirmedBooking.seats}
                {confirmedBooking.seatNumbers && confirmedBooking.seatNumbers.length > 0 && (
                  <span className="ml-2 font-mono text-xs text-teal-700">
                    ({confirmedBooking.seatNumbers.join(', ')})
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Confirmed Total</dt>
              <dd className="text-base font-bold text-teal-700">
                {formatInrFromPaise(confirmedBooking.totalPricePaise)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Booked At</dt>
              <dd className="font-medium text-slate-700">
                {formatDateTimeIst(confirmedBooking.bookedAt)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/my-bookings"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              My Bookings
            </Link>
            <Link
              to="/travels"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Explore More Travels
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const totalPaise = travel.pricePaise * seats;
  const canBook = travel.availableSeats >= 1 && seats >= 1 && seats <= travel.availableSeats;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link to="/travels" className="text-sm font-medium text-teal-700 hover:text-teal-900">
        ← Back to Explore Travels
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-teal-300">
              {travel.category}
            </span>
            <span className="font-mono text-xs text-slate-500">{travel.travelCode}</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">{travel.name}</h1>

          <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 p-4">
            <div>
              <p className="text-xs text-slate-500">Origin</p>
              <p className="text-base font-bold text-slate-900">{travel.origin}</p>
              <p className="mt-1 text-xs text-slate-600">
                {formatDateTimeIst(travel.departureTime)}
              </p>
            </div>
            <div className="text-center text-xs font-semibold text-teal-700">
              <p>{formatDuration(travel.departureTime, travel.arrivalTime)}</p>
              <p className="text-slate-400">────→</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Destination</p>
              <p className="text-base font-bold text-slate-900">{travel.destination}</p>
              <p className="mt-1 text-xs text-slate-600">
                {formatDateTimeIst(travel.arrivalTime)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600">
            Available seats: <strong className="text-slate-900">{travel.availableSeats}</strong> of{' '}
            {travel.totalSeats}
          </p>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-bold text-slate-900">
              Select Seats ({travel.category})
            </h2>
            <SeatMap
              category={travel.category}
              totalSeats={travel.totalSeats}
              availableSeats={travel.availableSeats}
              bookedSeats={bookedSeats}
              selectedSeats={selectedSeats}
              onToggleSeat={handleToggleSeat}
            />
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Booking Summary</h2>
          <p className="mt-1 text-xs text-slate-500">
            Unit price: {formatInrFromPaise(travel.pricePaise)} / seat
          </p>

          <div className="mt-5">
            <span className="block text-xs font-medium text-slate-700">Number of Seats</span>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease seats"
                disabled={seats <= 1 || submitting}
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-base font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-[2rem] text-center text-base font-bold text-slate-900">
                {seats}
              </span>
              <button
                type="button"
                aria-label="Increase seats"
                disabled={seats >= travel.availableSeats || submitting}
                onClick={() => setSeats((s) => Math.min(travel.availableSeats, s + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-base font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Total Price</span>
              <span className="text-xl font-bold text-slate-900">
                {formatInrFromPaise(totalPaise)}
              </span>
            </div>
          </div>

          {bookingError && (
            <div className="mt-4">
              <Alert variant="error">{bookingError}</Alert>
            </div>
          )}

          <Button
            type="button"
            variant="secondary"
            disabled={!canBook}
            isLoading={submitting}
            onClick={handleBook}
            className="mt-5 w-full"
          >
            {submitting ? 'Confirming...' : 'Confirm Booking'}
          </Button>
        </aside>
      </div>
    </div>
  );
}
