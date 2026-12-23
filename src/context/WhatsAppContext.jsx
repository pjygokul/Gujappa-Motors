import React, { createContext, useContext, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { WhatsAppBusinessModal } from '../components/WhatsAppBusinessModal';

const WhatsAppContext = createContext({
  activeBusiness: null,
  openWhatsAppPicker: () => {},
});

/**
 * Returns the exact business vertical name when the visitor is currently
 * browsing a specific business page (or a single-unit virtual workshop).
 * Returns null on general/multi-business pages so CTAs ask which business first.
 */
export function getActiveBusinessFromLocation(pathname, search = '') {
  if (pathname === '/motors') return 'GUJAPPA MOTORS';
  if (pathname === '/accessories') return 'GUJAPPA ACCESSORIES';
  if (pathname === '/alignment') return 'GUJAPPA WHEEL ALIGNMENT';
  if (pathname === '/nano-ceramic') return 'GUJAPPA NANO CERAMIC';

  if (pathname === '/virtual-workshop') {
    const facility = new URLSearchParams(search).get('facility');
    if (facility === 'motors') return 'GUJAPPA MOTORS';
    if (facility === 'alignment') return 'GUJAPPA WHEEL ALIGNMENT';
  }

  return null;
}

export function WhatsAppProvider({ children }) {
  const { pathname, search } = useLocation();
  const [pickerOpen, setPickerOpen] = useState(false);

  const activeBusiness = getActiveBusinessFromLocation(pathname, search);

  return (
    <WhatsAppContext.Provider
      value={{
        activeBusiness,
        openWhatsAppPicker: () => setPickerOpen(true),
      }}
    >
      {children}
      <WhatsAppBusinessModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
      />
    </WhatsAppContext.Provider>
  );
}

export function useWhatsApp() {
  return useContext(WhatsAppContext);
}
