import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './api';

const AuthContext = createContext(null);

export function PlatformAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [adminReady, setAdminReady] = useState(false);

  const [customer, setCustomer] = useState(null);
  const [customerReady, setCustomerReady] = useState(false);

  const refreshAdmin = useCallback(async () => {
    if (!getToken('admin')) {
      setAdminUser(null);
      setAdminReady(true);
      return null;
    }
    try {
      const res = await apiRequest('/auth/admin/me', { scope: 'admin' });
      setAdminUser(res.user);
      return res.user;
    } catch {
      setToken('admin', '');
      setAdminUser(null);
      return null;
    } finally {
      setAdminReady(true);
    }
  }, []);

  const refreshCustomer = useCallback(async () => {
    if (!getToken('customer')) {
      setCustomer(null);
      setCustomerReady(true);
      return null;
    }
    try {
      const res = await apiRequest('/auth/customer/me', { scope: 'customer' });
      setCustomer(res.customer);
      return res.customer;
    } catch {
      setToken('customer', '');
      setCustomer(null);
      return null;
    } finally {
      setCustomerReady(true);
    }
  }, []);

  useEffect(() => {
    refreshAdmin();
    refreshCustomer();
  }, [refreshAdmin, refreshCustomer]);

  const adminLogin = useCallback(async (username, password) => {
    const res = await apiRequest('/auth/admin/login', {
      method: 'POST',
      scope: 'public',
      body: { username, password },
    });
    setToken('admin', res.accessToken);
    setAdminUser(res.user);
    return res.user;
  }, []);

  const adminLogout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', scope: 'admin' });
    } catch {
      // ignore
    }
    setToken('admin', '');
    setAdminUser(null);
  }, []);

  const hasPermission = useCallback(
    (perm) => {
      if (!adminUser) return false;
      if (adminUser.role === 'SUPER_ADMIN') return true;
      return Array.isArray(adminUser.permissions) && adminUser.permissions.includes(perm);
    },
    [adminUser]
  );

  const sendCustomerOtp = useCallback(async (mobile) => {
    return apiRequest('/auth/customer/otp/send', {
      method: 'POST',
      scope: 'public',
      body: { mobile },
    });
  }, []);

  const verifyCustomerOtp = useCallback(async (mobile, otp) => {
    const res = await apiRequest('/auth/customer/otp/verify', {
      method: 'POST',
      scope: 'public',
      body: { mobile, otp },
    });
    setToken('customer', res.accessToken);
    setCustomer(res.customer);
    return res.customer;
  }, []);

  const customerBasicLogin = useCallback(async (fullName, mobile) => {
    const res = await apiRequest('/auth/customer/login-basic', {
      method: 'POST',
      scope: 'public',
      body: { fullName, mobile },
    });
    setToken('customer', res.accessToken);
    setCustomer(res.customer);
    return res.customer;
  }, []);

  const customerLogout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', scope: 'customer' });
    } catch {
      // ignore
    }
    setToken('customer', '');
    setCustomer(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        adminUser,
        adminReady,
        adminLogin,
        adminLogout,
        refreshAdmin,
        hasPermission,
        customer,
        customerReady,
        sendCustomerOtp,
        verifyCustomerOtp,
        customerBasicLogin,
        customerLogout,
        refreshCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function usePlatformAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('usePlatformAuth must be used inside PlatformAuthProvider');
  return ctx;
}
