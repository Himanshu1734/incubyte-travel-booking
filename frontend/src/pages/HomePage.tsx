import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listTravels } from '../api/travelApi.ts';
import { Button } from '../components/Button.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { TravelCategory, TravelServiceItem } from '../types/travel.ts';
import { formatDateTimeIst, formatInrFromPaise } from '../utils/formatters.ts';

const CATEGORIES: TravelCategory[] = ['Bus', 'Train', 'Flight'];

export function HomePage() {
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState<TravelCategory | ''>('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [featured, setFeatured] = useState<TravelServiceItem[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setFeatured([]);
      return;
    }

    let cancelled = false;
    void listTravels(token)
      .then((items) => {
        if (!cancelled) {
          setFeatured(items.slice(0, 3));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeatured([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (origin.trim()) params.set('origin', origin.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (departureDate) params.set('departureFrom', `${departureDate}T00:00:00.000Z`);

    const qs = params.toString();
    navigate(`/travels${qs ? `?${qs}` : ''}`);
  }

  return (
    <div>
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <span className="inline-flex items-center rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300 ring-1 ring-inset ring-teal-400/30">
            Demo Intercity Travel Platform
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">
            Travel Booking System
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Search upcoming Bus, Train, and Flight services across India, reserve seats atomically
            with instant INR pricing, and manage cancellations in one place.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 rounded-2xl bg-white p-4 text-slate-900 shadow-lg sm:p-6"
          >
            <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Travel category">
              <button
                type="button"
                onClick={() => setCategory('')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  category === ''
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Modes
              </button>
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    category === item
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="home-origin" className="block text-xs font-medium text-slate-600">
                  Origin City
                </label>
                <input
                  id="home-origin"
                  type="text"
                  placeholder="e.g. Ahmedabad"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label
                  htmlFor="home-destination"
                  className="block text-xs font-medium text-slate-600"
                >
                  Destination City
                </label>
                <input
                  id="home-destination"
                  type="text"
                  placeholder="e.g. Mumbai"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label htmlFor="home-date" className="block text-xs font-medium text-slate-600">
                  Departure Date
                </label>
                <input
                  id="home-date"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="flex items-end">
                <Button type="submit" variant="secondary" className="w-full">
                  Search Travels
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {isAuthenticated && featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Featured Upcoming Demo Services</h2>
              <p className="text-sm text-slate-600">
                Live schedules from your authenticated backend (fictional demo data).
              </p>
            </div>
            <Link
              to="/travels"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900"
            >
              View all →
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {featured.map((travel) => (
              <Link
                key={travel.id}
                to={`/travels/${travel.id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                    {travel.category}
                  </span>
                  <span className="font-mono text-slate-500">{travel.travelCode}</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{travel.name}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {travel.origin} → {travel.destination}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  {formatDateTimeIst(travel.departureTime)}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-base font-bold text-slate-900">
                    {formatInrFromPaise(travel.pricePaise)}
                  </span>
                  <span className="text-xs font-medium text-teal-700">
                    {travel.availableSeats} seats left
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Atomic Seat Reservations</h2>
            <p className="mt-2 text-sm text-slate-600">
              Every booking runs inside a database transaction so seats are never oversold.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Transparent INR Pricing</h2>
            <p className="mt-2 text-sm text-slate-600">
              Prices are stored in exact integer paise and preserved on your booking receipt.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">Instant Cancellation</h2>
            <p className="mt-2 text-sm text-slate-600">
              Cancel eligible upcoming bookings from My Bookings and restore seats immediately.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
