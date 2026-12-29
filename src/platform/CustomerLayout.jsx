import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Car, FileText, LogOut, ExternalLink } from 'lucide-react';
import { Logo } from '../components/Logo';
import { usePlatformAuth } from './AuthContext';

const TABS = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/vehicles', label: 'My Vehicles', icon: Car },
  { to: '/customer/invoices', label: 'Invoices', icon: FileText },
];

export function CustomerLayout() {
  const { customer, customerLogout } = usePlatformAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await customerLogout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-gujappa-silver text-gujappa-text">
      <header className="sticky top-0 z-30 border-b border-gujappa-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/customer/dashboard">
            <Logo variant="light" />
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <NavLink
                  key={t.to}
                  to={t.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-4 py-2 font-heading text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'bg-gujappa-navy text-white'
                        : 'text-gujappa-navy hover:bg-gujappa-navy-soft'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-gujappa-navy">{customer?.fullName}</p>
              <p className="text-[10px] text-gujappa-muted">{customer?.mobile}</p>
            </div>
            <Link
              to="/"
              title="Back to GUJAPPA website"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gujappa-border text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gujappa-border bg-white px-3 py-2 text-xs font-semibold text-gujappa-navy hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-gujappa-border bg-white py-2 shadow-nav md:hidden">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-lg px-4 py-1 text-[10px] font-semibold ${
                  isActive ? 'text-gujappa-orange' : 'text-gujappa-muted'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{t.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
