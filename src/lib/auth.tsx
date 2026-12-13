'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from './api';
import type { BluUser } from '@/types/blu';

interface AuthContextValue {
  user: BluUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<BluUser>;
  register: (payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    user_type: 'user' | 'worker';
    contact_number?: string;
  }) => Promise<BluUser | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'blu_api_token';
const USER_KEY = 'blu_user_profile';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<BluUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const persist = useCallback((nextUser: BluUser | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    if (typeof window !== 'undefined') {
      if (nextToken && nextUser) {
        window.localStorage.setItem(TOKEN_KEY, nextToken);
        window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(USER_KEY);
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const savedToken = typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_KEY) : null;
    if (!savedToken) {
      persist(null, null);
      setLoading(false);
      return;
    }
    try {
      const fresh = await apiFetch<BluUser>('/api/user', { token: savedToken });
      persist({ ...fresh, api_token: savedToken }, savedToken);
    } catch {
      persist(null, null);
    } finally {
      setLoading(false);
    }
  }, [persist]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedToken = window.localStorage.getItem(TOKEN_KEY);
      const savedUser = window.localStorage.getItem(USER_KEY);
      if (savedToken && savedUser) {
        try {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        } catch {
          // ignore corrupted storage
        }
      }
    }
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string): Promise<BluUser> => {
      const res = await apiFetch<{ data?: BluUser } & Partial<BluUser>>('/api/login', {
        method: 'POST',
        token: null,
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const userData = (res.data ?? res) as BluUser;
      const issuedToken = userData.api_token;
      if (!issuedToken) {
        throw new Error('Authentication succeeded but no API token was returned.');
      }
      persist(userData, issuedToken);
      return userData;
    },
    [persist]
  );

  const register = useCallback(
    async (payload: {
      first_name: string;
      last_name: string;
      email: string;
      password: string;
      user_type: 'user' | 'worker';
      contact_number?: string;
    }): Promise<BluUser | null> => {
      const username = `blu_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      const res = await apiFetch<{ data?: BluUser; message?: string }>('/api/register', {
        method: 'POST',
        token: null,
        body: JSON.stringify({
          ...payload,
          email: payload.email.trim().toLowerCase(),
          username,
          display_name: `${payload.first_name} ${payload.last_name}`.trim(),
        }),
      });
      const created = res.data ?? null;
      if (created?.api_token) {
        persist(created, created.api_token);
      }
      return created;
    },
    [persist]
  );

  const logout = useCallback(async () => {
    if (token) {
      try {
        await apiFetch('/api/auth/logout', { method: 'POST', token });
      } catch {
        // fallback to local clear even if token already expired
      }
    }
    persist(null, null);
  }, [token, persist]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function isAdminUser(user?: BluUser | null): boolean {
  if (!user) return false;
  if (user.user_type === 'admin' || user.user_type === 'demo_admin') return true;
  const roles = Array.isArray(user.user_role) ? user.user_role : [];
  return roles.some((r) => r === 'admin' || r === 'demo_admin');
}

export function isWorkerUser(user?: BluUser | null): boolean {
  if (!user) return false;
  return user.user_type === 'worker' || user.user_type === 'provider';
}

export function getPreferredPortalMode(user?: BluUser | null): 'customer' | 'worker' {
  if (!isWorkerUser(user)) return 'customer';
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('blu_selected_portal');
    if (saved === 'customer' || saved === 'worker') return saved;
  }
  return 'worker';
}

export function setPreferredPortalMode(mode: 'customer' | 'worker') {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('blu_selected_portal', mode);
  }
}

export function getDashboardHomeForUser(user?: BluUser | null): string {
  if (isAdminUser(user)) return '/admin';
  return '/account';
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
