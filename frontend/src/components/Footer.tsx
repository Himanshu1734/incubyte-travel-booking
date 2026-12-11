import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 2L15 9l7 3-7 3-3 7-3-7-7-3 7-3 3-7z"
                  />
                </svg>
              </span>
              <div>
                <span className="block text-base font-bold tracking-tight">TripVista</span>
                <span className="block text-[11px] uppercase tracking-wider text-teal-300">
                  Travel Booking System
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Intercity Bus, Train, and Flight seat reservation platform built for the Incubyte
              Software Craftsperson Apprenticeship assessment.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Navigation</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-teal-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/travels" className="hover:text-teal-300">
                  Explore Travels
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-teal-300">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-teal-300">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Transport Categories
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/travels?category=Bus" className="hover:text-teal-300">
                  Intercity Buses
                </Link>
              </li>
              <li>
                <Link to="/travels?category=Train" className="hover:text-teal-300">
                  Express Trains
                </Link>
              </li>
              <li>
                <Link to="/travels?category=Flight" className="hover:text-teal-300">
                  Domestic Flights
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Demonstration Notice
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              All schedules, routes, seat counts, and INR prices shown on TripVista are fictional
              demonstration data. No real payments or live carrier bookings are processed.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {year} TripVista · Travel Booking System · Candidate: Himanshu Dave</p>
          <p>Incubyte Software Craftsperson Apprenticeship Assessment</p>
        </div>
      </div>
    </footer>
  );
}
