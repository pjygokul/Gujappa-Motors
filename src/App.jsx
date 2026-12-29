import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import { MainLayout } from './layouts/MainLayout';
import { ScrollToTop } from './components/ScrollToTop';
import { LoadingScreen } from './components/LoadingScreen';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Businesses } from './pages/Businesses';
import { Motors } from './pages/Motors';
import { Accessories } from './pages/Accessories';
import { Alignment } from './pages/Alignment';
import { NanoCeramic } from './pages/NanoCeramic';
import { GalleryPage } from './pages/GalleryPage';
import { Contact } from './pages/Contact';
import { WorkshopLoadingScreen } from './components/virtual-workshop/WorkshopLoadingScreen';
import { PlatformAuthProvider } from './platform/AuthContext';
import { RequireAdmin, RequireCustomer } from './platform/ProtectedRoute';
import { AdminLayout } from './platform/AdminLayout';
import { CustomerLayout } from './platform/CustomerLayout';

const VirtualWorkshop = lazy(() => import('./pages/VirtualWorkshop'));

// Lazy-loaded Admin Portal modules (zero impact on public website initial bundle)
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminVehicles = lazy(() => import('./pages/admin/AdminVehicles'));
const AdminServices = lazy(() => import('./pages/admin/AdminServices'));
const AdminSales = lazy(() => import('./pages/admin/AdminSales'));
const AdminInventory = lazy(() => import('./pages/admin/AdminInventory'));
const AdminEmployees = lazy(() => import('./pages/admin/AdminEmployees'));
const AdminBranches = lazy(() => import('./pages/admin/AdminBranches'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminAiAnalysis = lazy(() => import('./pages/admin/AdminAiAnalysis'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

// Lazy-loaded Customer Portal modules
const CustomerLogin = lazy(() => import('./pages/customer/CustomerLogin'));
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const CustomerVehicles = lazy(() => import('./pages/customer/CustomerVehicles'));
const CustomerVehicleHistory = lazy(() => import('./pages/customer/CustomerVehicleHistory'));
const CustomerInvoices = lazy(() => import('./pages/customer/CustomerInvoices'));

function PortalFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gujappa-silver">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gujappa-navy/15 border-t-gujappa-orange" />
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-gujappa-navy">
          Loading Portal…
        </p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <PlatformAuthProvider>
          <LoadingScreen />
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<PortalFallback />}>
              <Routes>
                {/* Public Corporate Website (100% preserved) */}
                <Route element={<MainLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/businesses" element={<Businesses />} />
                  <Route path="/motors" element={<Motors />} />
                  <Route path="/accessories" element={<Accessories />} />
                  <Route path="/alignment" element={<Alignment />} />
                  <Route path="/nano-ceramic" element={<NanoCeramic />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route
                    path="/virtual-workshop"
                    element={
                      <Suspense fallback={<WorkshopLoadingScreen message="Loading 3D Virtual Workshop module…" />}>
                        <VirtualWorkshop />
                      </Suspense>
                    }
                  />
                  <Route path="/contact" element={<Contact />} />
                </Route>

                {/* Admin Portal Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={
                    <RequireAdmin>
                      <AdminLayout />
                    </RequireAdmin>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<RequireAdmin permission="dashboard.read"><AdminDashboard /></RequireAdmin>} />
                  <Route path="customers" element={<RequireAdmin permission="customers.read"><AdminCustomers /></RequireAdmin>} />
                  <Route path="vehicles" element={<RequireAdmin permission="vehicles.read"><AdminVehicles /></RequireAdmin>} />
                  <Route path="services" element={<RequireAdmin permission="services.read"><AdminServices /></RequireAdmin>} />
                  <Route path="sales" element={<RequireAdmin permission="invoices.read"><AdminSales /></RequireAdmin>} />
                  <Route path="inventory" element={<RequireAdmin permission="inventory.read"><AdminInventory /></RequireAdmin>} />
                  <Route path="employees" element={<RequireAdmin permission="employees.read"><AdminEmployees /></RequireAdmin>} />
                  <Route path="branches" element={<RequireAdmin permission="branches.read"><AdminBranches /></RequireAdmin>} />
                  <Route path="reports" element={<RequireAdmin permission="reports.read"><AdminReports /></RequireAdmin>} />
                  <Route path="ai-analysis" element={<RequireAdmin permission="ai.read"><AdminAiAnalysis /></RequireAdmin>} />
                  <Route path="settings" element={<RequireAdmin permission="settings.manage"><AdminSettings /></RequireAdmin>} />
                </Route>

                {/* Customer Portal Routes */}
                <Route path="/login" element={<CustomerLogin />} />
                <Route
                  path="/customer"
                  element={
                    <RequireCustomer>
                      <CustomerLayout />
                    </RequireCustomer>
                  }
                >
                  <Route index element={<Navigate to="/customer/dashboard" replace />} />
                  <Route path="dashboard" element={<CustomerDashboard />} />
                  <Route path="vehicles" element={<CustomerVehicles />} />
                  <Route path="vehicles/:id/history" element={<CustomerVehicleHistory />} />
                  <Route path="invoices" element={<CustomerInvoices />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </PlatformAuthProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
