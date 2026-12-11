import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listTravels } from '../api/travelApi';

type TravelCategory = 'Bus' | 'Train' | 'Flight';
type TravelServiceItem = Awaited<ReturnType<typeof listTravels>>[number];
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { formatDateTimeIst, formatDuration, formatInrFromPaise } from '../utils/formatters';

const CATEGORIES: Array<{ label: string; value: '' | TravelCategory }> = [
  { label: 'All', value: '' },
  { label: 'Bus', value: 'Bus' },
  { label: 'Train', value: 'Train' },
  { label: 'Flight', value: 'Flight' },
];

const POPULAR_DESTINATIONS = [
  {
    city: 'Goa',
    tagline: 'Coastal beaches & relaxed retreats',
    image:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Mumbai',
    tagline: 'Financial hub & Marine Drive',
    image:
      'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Jaipur',
    tagline: 'The Pink City & royal forts',
    image:
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Udaipur',
    tagline: 'City of Lakes & heritage palaces',
    image:
      'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Delhi',
    tagline: 'Capital heritage & vibrant markets',
    image:
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
  },
  {
    city: 'Ahmedabad',
    tagline: 'Sabarmati riverfront & textile heritage',
    image:
      'https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&w=800&q=80',
  },
];

function CategoryIcon({ category }: { category: '' | TravelCategory }) {
  if (category === 'Bus') {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 6v6m8-6v6M4 10h16M6 18h12a2 2 0 002-2V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9a2 2 0 002 2zm1 0v2m10-2v2" />
      </svg>
    );
  }
  if (category === 'Train') {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 3h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zm0 8h12M8 15h.01M16 15h.01M7 17l-2 4m12-4l2 4" />
      </svg>
    );
  }
  if (category === 'Flight') {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
    </svg>
  );
}

export function HomePage() {
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState<'' | TravelCategory>('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');

  const [featured, setFeatured] = useState<TravelServiceItem[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setFeatured([]);
      return;
    }

    let cancelled = false;
    setFeaturedLoading(true);
    listTravels(token)
      .then((res) => {
        if (!cancelled) {
          setFeatured(res.slice(0, 6));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeatured([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setFeaturedLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  function handleSwap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (origin.trim()) params.set('origin', origin.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (departureDate) params.set('departureFrom', departureDate);
    const query = params.toString();
    navigate(query ? `/travels?${query}` : '/travels');
  }

  return (
    <div className="bg-slate-50">
      {/* Hero Section with Travel Imagery */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <img
          src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1800&q=80"
          alt="Scenic Indian travel landscape"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-900/75 to-slate-900/95" />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-teal-500/20 px-3.5 py-1 text-xs font-semibold text-teal-200 ring-1 ring-inset ring-teal-400/30">
              TripVista · Demo Intercity Travel Platform
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Your Next Journey Starts Here
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">
              Search and book intercity buses, express trains, and domestic flights across India with
              clear INR pricing and instant seat confirmation.
            </p>
          </div>

          {/* Floating Search Panel */}
          <form
            onSubmit={handleSearch}
            className="mt-10 rounded-2xl border border-white/15 bg-white p-5 text-slate-900 shadow-2xl sm:p-6"
          >
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Travel category">
              {CATEGORIES.map((item) => {
                const active = category === item.value;
                return (
                  <button
                    key={item.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(item.value)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <CategoryIcon category={item.value} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_auto]">
              <div>
                <label htmlFor="home-origin" className="block text-xs font-semibold text-slate-600">
                  Origin City
                </label>
                <input
                  id="home-origin"
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="e.g. Delhi"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="flex items-end justify-center">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap origin and destination"
                  title="Swap origin and destination"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-slate-700 transition-colors hover:bg-teal-50 hover:text-teal-700"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </button>
              </div>

              <div>
                <label
                  htmlFor="home-destination"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Destination City
                </label>
                <input
                  id="home-destination"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Mumbai"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label htmlFor="home-date" className="block text-xs font-semibold text-slate-600">
                  Departure Date
                </label>
                <input
                  id="home-date"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="flex items-end">
                <Button type="submit" className="w-full py-2.5">
                  Search Travels
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Destinations</h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore upcoming demo routes to major Indian cities.
            </p>
          </div>
          <Link to="/travels" className="text-sm font-semibold text-teal-700 hover:text-teal-800">
            View all routes →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_DESTINATIONS.map((dest) => (
            <Link
              key={dest.city}
              to={`/travels?destination=${encodeURIComponent(dest.city)}`}
              aria-label={`Explore ${dest.city}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
            >
              <img
                src={dest.image}
                alt={dest.city}
                loading="lazy"
                className="h-48 w-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <h3 className="text-lg font-bold">{dest.city}</h3>
                <p className="mt-0.5 text-xs text-slate-200">{dest.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Explore by Transport Type */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">Explore by Transport Type</h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose the travel mode that fits your schedule and budget.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {[
              {
                category: 'Bus' as TravelCategory,
                title: 'Intercity Buses',
                desc: 'AC sleeper and Volvo coaches connecting nearby and regional cities.',
              },
              {
                category: 'Train' as TravelCategory,
                title: 'Express Trains',
                desc: 'Overnight and day express rail services across major Indian corridors.',
              },
              {
                category: 'Flight' as TravelCategory,
                title: 'Domestic Flights',
                desc: 'Direct air connections between metropolitan and tourist hubs.',
              },
            ].map((item) => (
              <Link
                key={item.category}
                to={`/travels?category=${item.category}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-teal-300">
                    <CategoryIcon category={item.category} />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-teal-700">
                  Browse {item.category}s →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Upcoming Journeys (authenticated) */}
      {isAuthenticated && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Featured Upcoming Journeys</h2>
              <p className="mt-1 text-sm text-slate-600">
                Live demo schedules from the TripVista database.
              </p>
            </div>
            <Link to="/travels" className="text-sm font-semibold text-teal-700 hover:text-teal-800">
              View all →
            </Link>
          </div>

          {featuredLoading ? (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">No upcoming demo services found.</p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((travel) => {
                const soldOut = travel.availableSeats === 0;
                return (
                  <div
                    key={travel.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          <CategoryIcon category={travel.category} />
                          {travel.category}
                        </span>
                        <span className="text-xs font-mono text-slate-500">{travel.travelCode}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900">{travel.name}</h3>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {travel.origin} → {travel.destination}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDateTimeIst(travel.departureTime)} ·{' '}
                        {formatDuration(travel.departureTime, travel.arrivalTime)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="text-lg font-bold text-slate-900">
                          {formatInrFromPaise(travel.pricePaise)}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {soldOut ? 'Sold Out' : `${travel.availableSeats} seats left`}
                        </span>
                      </div>
                      <Link
                        to={`/travels/${travel.id}`}
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {soldOut ? 'View' : 'Book Now'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* How It Works & Why Choose TripVista */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">How It Works</h2>
            <div className="mt-5 space-y-4">
              {[
                {
                  step: '1',
                  title: 'Search Routes',
                  text: 'Filter upcoming Bus, Train, and Flight services by city, date, and INR budget.',
                },
                {
                  step: '2',
                  title: 'Select Seats & Book',
                  text: 'Pick your seat count, review the exact INR total, and receive a booking reference.',
                },
                {
                  step: '3',
                  title: 'Manage or Cancel',
                  text: 'View your upcoming trips in My Bookings and cancel eligible journeys anytime.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">Why Choose TripVista</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: 'Clear INR Pricing',
                  text: 'Exact rupee totals with no hidden fees or surprise surcharges.',
                },
                {
                  title: 'Instant Seat Confirmation',
                  text: 'Reliable seat reservation that prevents double-booking.',
                },
                {
                  title: 'Flexible Cancellations',
                  text: 'Cancel eligible upcoming bookings and restore seats immediately.',
                },
                {
                  title: 'Unified Travel Search',
                  text: 'Compare buses, trains, and flights in one clean interface.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
