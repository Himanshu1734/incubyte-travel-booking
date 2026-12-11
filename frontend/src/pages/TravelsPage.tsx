import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiError } from '../api/http.ts';
import { searchTravels } from '../api/travelApi.ts';
import { Alert } from '../components/Alert.tsx';
import { Button } from '../components/Button.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { TravelCategory, TravelSearchParams, TravelServiceItem } from '../types/travel.ts';
import {
  formatDateTimeIst,
  formatDuration,
  formatInrFromPaise,
  rupeesToPaise,
} from '../utils/formatters.ts';

const CATEGORIES: TravelCategory[] = ['Bus', 'Train', 'Flight'];

export function TravelsPage() {
  const { token, refreshSession } = useAuth();
  const [searchParams] = useSearchParams();

  const [nameOrCode, setNameOrCode] = useState(searchParams.get('name') ?? '');
  const [origin, setOrigin] = useState(searchParams.get('origin') ?? '');
  const [destination, setDestination] = useState(searchParams.get('destination') ?? '');
  const [category, setCategory] = useState<TravelCategory | ''>(
    (searchParams.get('category') as TravelCategory | null) ?? '',
  );
  const [departureFrom, setDepartureFrom] = useState(
    searchParams.get('departureFrom')?.slice(0, 10) ?? '',
  );
  const [departureTo, setDepartureTo] = useState('');
  const [minPriceInr, setMinPriceInr] = useState('');
  const [maxPriceInr, setMaxPriceInr] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [travels, setTravels] = useState<TravelServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (params: TravelSearchParams) => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const results = await searchTravels(token, params);
        setTravels(results);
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

  function buildParams(): TravelSearchParams {
    const params: TravelSearchParams = {};
    if (nameOrCode.trim()) params.name = nameOrCode.trim();
    if (origin.trim()) params.origin = origin.trim();
    if (destination.trim()) params.destination = destination.trim();
    if (category) params.category = category;
    if (departureFrom) params.departureFrom = `${departureFrom}T00:00:00.000Z`;
    if (departureTo) params.departureTo = `${departureTo}T23:59:59.999Z`;
    const minPaise = rupeesToPaise(minPriceInr);
    const maxPaise = rupeesToPaise(maxPriceInr);
    if (minPaise !== undefined) params.minPricePaise = minPaise;
    if (maxPaise !== undefined) params.maxPricePaise = maxPaise;
    if (onlyAvailable) params.onlyAvailable = true;
    return params;
  }

  useEffect(() => {
    void runSearch(buildParams());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(buildParams());
  }

  function handleClear() {
    setNameOrCode('');
    setOrigin('');
    setDestination('');
    setCategory('');
    setDepartureFrom('');
    setDepartureTo('');
    setMinPriceInr('');
    setMaxPriceInr('');
    setOnlyAvailable(false);
    void runSearch({});
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Demo Schedules & Fares
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Explore Travels
          </h1>
        </div>
        <p className="text-sm font-medium text-slate-600">
          {loading ? 'Searching...' : `${travels.length} service${travels.length === 1 ? '' : 's'} found`}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-name" className="block text-xs font-medium text-slate-700">
              Travel Name
            </label>
            <input
              id="filter-name"
              type="text"
              placeholder="e.g. Gujarat Express"
              value={nameOrCode}
              onChange={(e) => setNameOrCode(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-origin" className="block text-xs font-medium text-slate-700">
              Origin
            </label>
            <input
              id="filter-origin"
              type="text"
              placeholder="e.g. Ahmedabad"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-destination"
              className="block text-xs font-medium text-slate-700"
            >
              Destination
            </label>
            <input
              id="filter-destination"
              type="text"
              placeholder="e.g. Mumbai"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-slate-700">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TravelCategory | '')}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-from" className="block text-xs font-medium text-slate-700">
              Departure From
            </label>
            <input
              id="filter-from"
              type="date"
              value={departureFrom}
              onChange={(e) => setDepartureFrom(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="block text-xs font-medium text-slate-700">
              Departure To
            </label>
            <input
              id="filter-to"
              type="date"
              value={departureTo}
              onChange={(e) => setDepartureTo(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-700">
              Min Price (INR)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              placeholder="0"
              value={minPriceInr}
              onChange={(e) => setMinPriceInr(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-700">
              Max Price (INR)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              placeholder="5000"
              value={maxPriceInr}
              onChange={(e) => setMaxPriceInr(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Available seats only
          </label>

          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={handleClear}>
              Clear Filters
            </Button>
            <Button type="submit" variant="secondary">
              Apply Filters
            </Button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mb-6">
          <Alert variant="error">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-xl border border-slate-200 bg-slate-100 p-5"
            />
          ))}
        </div>
      ) : travels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No upcoming travel services match your filters.
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try adjusting your origin, destination, or price range.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {travels.map((travel) => {
            const isSoldOut = travel.availableSeats <= 0;
            return (
              <article
                key={travel.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-teal-300">
                      {travel.category}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{travel.travelCode}</span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">{travel.name}</h2>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {travel.origin} → {travel.destination}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p>Departs: {formatDateTimeIst(travel.departureTime)}</p>
                    <p>Arrives: {formatDateTimeIst(travel.arrivalTime)}</p>
                    <p>Duration: {formatDuration(travel.departureTime, travel.arrivalTime)}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-lg font-bold text-slate-900">
                      {formatInrFromPaise(travel.pricePaise)}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        isSoldOut ? 'text-rose-600' : 'text-teal-700'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : `${travel.availableSeats} seats available`}
                    </p>
                  </div>

                  {isSoldOut ? (
                    <Button disabled variant="outline">
                      Sold Out
                    </Button>
                  ) : (
                    <Link
                      to={`/travels/${travel.id}`}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      Book Now
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
