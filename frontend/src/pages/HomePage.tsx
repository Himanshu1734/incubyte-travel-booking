import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';

export function HomePage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
          Phase 5 · Authentication Foundation
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Travel Booking System
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Welcome to the Incubyte Software Craftsperson Assessment workspace. This foundation
          provides secure user registration, JWT-authenticated sign-in, and protected account
          routes while travel booking domain requirements are confirmed.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Go to Dashboard ({user?.name})
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Create an account
              </Link>
              <Link
                to="/login"
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
