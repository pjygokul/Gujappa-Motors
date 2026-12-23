import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingWhatsApp } from '../components/WhatsAppButton';
import { WhatsAppProvider } from '../context/WhatsAppContext';

export function MainLayout() {
  const { pathname } = useLocation();

  return (
    <WhatsAppProvider>
      <div className="flex min-h-screen flex-col bg-white text-gujappa-text">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-gujappa-orange focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" className="flex-1">
          <motion.div
            key={pathname}
            initial={{ y: 8 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>

        <Footer />
        <FloatingWhatsApp />
      </div>
    </WhatsAppProvider>
  );
}
