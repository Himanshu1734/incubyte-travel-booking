import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../api/http.ts';
import { createTravel, getTravelById, updateTravel } from '../../api/travelApi.ts';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { Alert } from '../../components/Alert.tsx';
import { Button } from '../../components/Button.tsx';
import { LoadingSpinner } from '../../components/LoadingSpinner.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import type { TravelCategory } from '../../types/travel.ts';
import { rupeesToPaise } from '../../utils/formatters.ts';

function isoToIstInput(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  return new Date(ms + istOffsetMs).toISOString().slice(0, 16);
}

function istInputToIso(value: string): string {
  return new Date(`${value}:00+05:30`).toISOString();
}

export function AdminTravelFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { token, refreshSession } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [travelCode, setTravelCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TravelCategory>('Train');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureIst, setDepartureIst] = useState('');
  const [arrivalIst, setArrivalIst] = useState('');
  const [priceInr, setPriceInr] = useState('');
  const [totalSeats, setTotalSeats] = useState('');
  const [availableSeats, setAvailableSeats] = useState('');

  useEffect(() => {
    if (!isEdit || !id || !token) return;
    let cancelled = false;
    setLoading(true);
    void getTravelById(token, id)
      .then((t) => {
        if (cancelled) return;
        setTravelCode(t.travelCode);
        setName(t.name);
        setCategory(t.category);
        setOrigin(t.origin);
        setDestination(t.destination);
        setDepartureIst(isoToIstInput(t.departureTime));
        setArrivalIst(isoToIstInput(t.arrivalTime));
        setPriceInr(String(t.pricePaise / 100));
        setTotalSeats(String(t.totalSeats));
        setAvailableSeats(String(t.availableSeats));
      })
      .catch(async (err) => {
        if (err instanceof ApiError && err.status === 401) {
          await refreshSession();
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load travel service.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEdit, id, token, refreshSession]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || submitting) return;
    setError(null);

    if (!travelCode.trim() || !name.trim() || !origin.trim() || !destination.trim()) {
      setError('Travel code, service name, origin, and destination are required.');
      return;
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Origin and destination must be different.');
      return;
    }
    if (!departureIst || !arrivalIst) {
      setError('Departure and arrival date/time are required.');
      return;
    }

    const departureTime = istInputToIso(departureIst);
    const arrivalTime = istInputToIso(arrivalIst);
    if (Date.parse(departureTime) >= Date.parse(arrivalTime)) {
      setError('Arrival time must be after departure time.');
      return;
    }
    if (!isEdit && Date.parse(departureTime) <= Date.now()) {
      setError('Departure time must be in the future.');
      return;
    }

    const pricePaise = rupeesToPaise(priceInr);
    if (!pricePaise || pricePaise <= 0) {
      setError('Price per seat must be a positive INR amount.');
      return;
    }

    const total = Number(totalSeats);
    const available = Number(availableSeats);
    if (!Number.isInteger(total) || total < 1) {
      setError('Total seats must be a positive whole number.');
      return;
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      setError('Available seats must be between 0 and total seats.');
      return;
    }

    const payload = {
      travelCode: travelCode.trim(),
      name: name.trim(),
      category,
      origin: origin.trim(),
      destination: destination.trim(),
      departureTime,
      arrivalTime,
      pricePaise,
      totalSeats: total,
      availableSeats: available,
    };

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateTravel(token, id, payload);
        navigate('/admin/travels', {
          replace: true,
          state: { successMessage: `Updated ${payload.name} (${payload.travelCode}).` },
        });
      } else {
        await createTravel(token, payload);
        navigate('/admin/travels', {
          replace: true,
          state: { successMessage: `Created ${payload.name} (${payload.travelCode}).` },
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await refreshSession();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to save travel service.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminLayout>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Travel Service' : 'Add New Travel Service'}
          </h1>
          <Link to="/admin/travels" className="text-sm font-medium text-teal-700">
            ← Back to Manage Travels
          </Link>
        </div>

        {error && (
          <div className="mb-5">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading travel details..." />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-code" className="block text-xs font-medium text-slate-700">
                Travel Code
              </label>
              <input
                id="t-code"
                type="text"
                value={travelCode}
                onChange={(e) => setTravelCode(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-name" className="block text-xs font-medium text-slate-700">
                Service Name
              </label>
              <input
                id="t-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-cat" className="block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                id="t-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as TravelCategory)}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Bus">Bus</option>
                <option value="Train">Train</option>
                <option value="Flight">Flight</option>
              </select>
            </div>

            <div>
              <label htmlFor="t-price" className="block text-xs font-medium text-slate-700">
                Price per Seat (INR)
              </label>
              <input
                id="t-price"
                type="number"
                step="0.01"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-origin" className="block text-xs font-medium text-slate-700">
                Origin City
              </label>
              <input
                id="t-origin"
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-dest" className="block text-xs font-medium text-slate-700">
                Destination City
              </label>
              <input
                id="t-dest"
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-dep" className="block text-xs font-medium text-slate-700">
                Departure (IST)
              </label>
              <input
                id="t-dep"
                type="datetime-local"
                value={departureIst}
                onChange={(e) => setDepartureIst(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-arr" className="block text-xs font-medium text-slate-700">
                Arrival (IST)
              </label>
              <input
                id="t-arr"
                type="datetime-local"
                value={arrivalIst}
                onChange={(e) => setArrivalIst(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-total" className="block text-xs font-medium text-slate-700">
                Total Seats
              </label>
              <input
                id="t-total"
                type="number"
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-avail" className="block text-xs font-medium text-slate-700">
                Available Seats
              </label>
              <input
                id="t-avail"
                type="number"
                value={availableSeats}
                onChange={(e) => setAvailableSeats(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="mt-2 sm:col-span-2">
              <Button type="submit" variant="secondary" isLoading={submitting}>
                {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Travel'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}
