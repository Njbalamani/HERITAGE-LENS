import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import type { User } from '../types';

type AuthCtx = {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = async () => {
    const token = localStorage.getItem('hl_access');
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const res = await api.get('/accounts/me/');
      setUser(res.data);
    } catch {
      setUser(null);
      localStorage.removeItem('hl_access');
      localStorage.removeItem('hl_refresh');
    } finally { setLoading(false); }
  };

  useEffect(() => { refreshMe(); }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post('/auth/token/', { username, password });
    localStorage.setItem('hl_access', res.data.access);
    localStorage.setItem('hl_refresh', res.data.refresh);
    const me = await api.get('/accounts/me/');
    setUser(me.data);
  };

  const logout = () => {
    localStorage.removeItem('hl_access');
    localStorage.removeItem('hl_refresh');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, logout, refreshMe }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
