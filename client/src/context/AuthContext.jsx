import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const data = await api.getMe();
      setAuthenticated(Boolean(data.authenticated));
      setAdmin(data.admin || null);
      setCsrfToken(data.csrfToken || '');
    } catch {
      setAuthenticated(false);
      setAdmin(null);
      setCsrfToken('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    setAuthenticated(Boolean(data.authenticated));
    setAdmin(data.admin || null);
    setCsrfToken(data.csrfToken || '');
    return data;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setAuthenticated(false);
      setAdmin(null);
      setCsrfToken('');
    }
  };

  return (
    <AuthContext.Provider
      value={{ authenticated, admin, loading, login, logout, checkSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
