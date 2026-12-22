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

const VirtualWorkshop = lazy(() => import('./pages/VirtualWorkshop'));

export function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <LoadingScreen />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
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
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
