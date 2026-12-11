import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';

export function AdminLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const navItems = [
    { to: '/admin', label: 'Admin Overview' },
    { to: '/admin/travels', label: 'Manage Travels' },
    { to: '/admin/travels/new', label: 'Add New Travel' },
    { to: '/', label: 'Customer Website' },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
      <aside className="w-full shrink-0 rounded-2xl bg-slate-900 p-5 text-white lg:w-64">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
          Admin Console
        </p>
        <nav aria-label="Admin navigation" className="mt-4 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 rounded-lg border border-slate-700 px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            Logout
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
