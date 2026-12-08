import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../services/api';
import { readSavedAuth } from './authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readSavedAuth);
  const customer = auth?.customer || null;
  const token = auth?.token || null;
  const role = customer?.role || null;

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('swiftparcel_token', data.token);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(data.customer));
    setAuth({ token: data.token, customer: data.customer });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_customer');
    setAuth(null);
  }, []);

  const value = useMemo(
    () => ({ customer, token, role, login, logout }),
    [customer, token, role, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
