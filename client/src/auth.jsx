import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('artspace_token');
    if (!token) { setReady(true); return; }
    api.me().then((d) => setUser(d.user)).catch(() => localStorage.removeItem('artspace_token')).finally(() => setReady(true));
  }, []);

  const apply = useCallback((d) => {
    localStorage.setItem('artspace_token', d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const login = useCallback(async (email, password) => apply(await api.login({ email, password })), [apply]);
  const register = useCallback(async (body) => apply(await api.register(body)), [apply]);
  const logout = useCallback(() => { localStorage.removeItem('artspace_token'); setUser(null); }, []);
  const patchUser = useCallback((u) => setUser(u), []);

  const value = useMemo(() => ({ user, ready, login, register, logout, patchUser, isAdmin: user?.role === 'ADMIN' }), [user, ready, login, register, logout, patchUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth вне AuthProvider');
  return ctx;
};
