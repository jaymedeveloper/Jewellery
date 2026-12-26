import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEYS } from '../lib/api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    email: string;
    first_name: string;
    last_name?: string;
    password: string;
  }) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEYS.access);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<User>('/auth/me/');
      setUser(res.data);
    } catch {
      localStorage.removeItem(TOKEN_KEYS.access);
      localStorage.removeItem(TOKEN_KEYS.refresh);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ access: string; refresh: string; user: User }>('/auth/login/', {
      email,
      password,
    });
    localStorage.setItem(TOKEN_KEYS.access, res.data.access);
    localStorage.setItem(TOKEN_KEYS.refresh, res.data.refresh);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(
    async (payload: { email: string; first_name: string; last_name?: string; password: string }) => {
      const res = await api.post<{ access: string; refresh: string; user: User }>(
        '/auth/register/',
        payload
      );
      localStorage.setItem(TOKEN_KEYS.access, res.data.access);
      localStorage.setItem(TOKEN_KEYS.refresh, res.data.refresh);
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEYS.access);
    localStorage.removeItem(TOKEN_KEYS.refresh);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: Boolean(user?.is_staff),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
