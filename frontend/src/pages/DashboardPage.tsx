import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings } from '../api/bookingApi.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { BookingItem } from '../types/travel.ts';
import { formatDateTimeIst, formatInrFromPaise } from '../utils/formatters.ts';

export function DashboardPage() {
  const { user, token, refreshSession } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  useEffect(() => {
    void refreshSession().catch(() => {
      // 401 handled inside refreshSession
    });
  }, [refreshSession]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void getMyBookings(token)
      .then((items) => {
        if (!cancelled) {
          setBookings(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBookings([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const cancelledCount = bookings.filter((b) => b.status === 'CANCELLED').length;
  const nextUpcoming = bookings.find(
    (b) => b.status === 'CONFIRMED' && Date.parse(b.travel.departureTime) > Date.now(),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Authenticated Session
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Account Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">Welcome back, {user?.name}.</p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-200">
            Active JWT Session
          </span>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Account Email
            </dt>
            <dd className="mt-1 truncate text-sm font-semibold text-slate-900">{user?.email}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Total Bookings
            </dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{bookings.length}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Confirmed
            </dt>
            <dd className="mt-1 text-xl font-bold text-teal-700">{confirmedCount}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Cancelled
            </dt>
            <dd className="mt-1 text-xl font-bold text-slate-600">{cancelledCount}</dd>
          </div>
        </dl>

        {nextUpcoming && (
          <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Next Upcoming Trip
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-base font-bold text-slate-900">{nextUpcoming.travel.name}</p>
                <p className="text-sm text-slate-600">
                  {nextUpcoming.travel.origin} → {nextUpcoming.travel.destination} ·{' '}
                  {formatDateTimeIst(nextUpcoming.travel.departureTime)}
                </p>
              </div>
              <p className="text-base font-bold text-slate-900">
                {formatInrFromPaise(nextUpcoming.totalPricePaise)}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/travels"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore Travels
          </Link>
          <Link
            to="/my-bookings"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
