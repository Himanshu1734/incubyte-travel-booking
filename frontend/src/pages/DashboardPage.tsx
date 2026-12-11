import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';

export function DashboardPage() {
  const { user, refreshSession } = useAuth();

  useEffect(() => {
    void refreshSession().catch(() => {
      // Network errors during background refresh keep current in-memory session
      // while 401 responses are handled inside refreshSession.
    });
  }, [refreshSession]);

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
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-200">
            Active JWT Session
          </span>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Full Name
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{user?.name}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Email Address
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">{user?.email}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-sm text-slate-600">
          Travel booking modules will be added here once the official Incubyte Travel Booking
          assessment requirements are confirmed.
        </div>
      </div>
    </div>
  );
}
