import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  Receipt,
  Package,
  UserCog,
  Building2,
  BarChart3,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Bell,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { usePlatformAuth } from './AuthContext';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard.read' },
  { to: '/admin/customers', label: 'Customers', icon: Users, perm: 'customers.read' },
  { to: '/admin/vehicles', label: 'Vehicles', icon: Car, perm: 'vehicles.read' },
  { to: '/admin/services', label: 'Services & Jobs', icon: Wrench, perm: 'services.read' },
  { to: '/admin/sales', label: 'Sales & Billing', icon: Receipt, perm: 'invoices.read' },
  { to: '/admin/inventory', label: 'Inventory', icon: Package, perm: 'inventory.read' },
  { to: '/admin/employees', label: 'Employees', icon: UserCog, perm: 'employees.read' },
  { to: '/admin/branches', label: 'Branches', icon: Building2, perm: 'branches.read' },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3, perm: 'reports.read' },
  { to: '/admin/ai-analysis', label: 'AI Analysis', icon: Sparkles, perm: 'ai.read', badge: 'AI' },
  { to: '/admin/settings', label: 'Settings', icon: Settings, perm: 'settings.manage' },
];

export function AdminLayout() {
  const { adminUser, adminLogout, hasPermission } = usePlatformAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const visibleItems = NAV_ITEMS.filter((item) => hasPermission(item.perm));

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-gujappa-navy text-white">
      <div className="flex h-[70px] items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
          <Logo variant="dark" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <div className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2">
          <p className="font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-gujappa-orange">
            {adminUser?.branch ? 'Branch Admin' : 'Management Admin'}
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-white">
            {adminUser?.branch?.name || 'All 4 GUJAPPA Branches'}
          </p>
        </div>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gujappa-orange text-white shadow-sm'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span className="rounded bg-white/20 px-1.5 py-0.5 font-heading text-[9px] font-bold uppercase tracking-[0.1em]">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gujappa-silver text-gujappa-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-gujappa-charcoal/55 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[268px] shadow-2xl">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between gap-4 border-b border-gujappa-border bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gujappa-border text-gujappa-navy hover:border-gujappa-orange lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-gujappa-orange">
                GUJAPPA Enterprise
              </p>
              <p className="font-heading text-xs font-semibold text-gujappa-navy">
                Automotive Management Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/inventory"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gujappa-border text-gujappa-navy hover:border-gujappa-orange hover:text-gujappa-orange"
              title="Inventory alerts"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2.5 rounded-lg border border-gujappa-border bg-gujappa-silver/60 px-3 py-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gujappa-navy font-heading text-xs font-bold text-white">
                {(adminUser?.fullName || 'A').charAt(0).toUpperCase()}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold leading-tight text-gujappa-navy">
                  {adminUser?.fullName || 'Administrator'}
                </p>
                <p className="text-[10px] font-medium text-gujappa-muted">
                  {adminUser?.roleDisplayName || adminUser?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
