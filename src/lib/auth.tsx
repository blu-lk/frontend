'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useT } from '@/lib/i18n';
import { apiFetch, ApiError, BFF_SESSION_SENTINEL } from './api';
import type { BluUser } from '@/types/blu';

interface AuthContextValue {
  user: BluUser | null;
  authenticated: boolean;
  /**
   * Non-secret sentinel when signed in via HttpOnly BFF cookie (never contains a raw API token).
   * Preserved for backwards compatibility with existing dashboard guards (`if (!token) return`).
   */
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<BluUser>;
  register: (payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    user_type?: 'user' | 'worker';
    account_intent?: 'professional' | 'employer' | 'both';
    contact_number?: string;
    preferred_locale?: 'en' | 'si' | 'ta';
    remember?: boolean;
  }) => Promise<BluUser | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const RETRY_DELAYS_MS = [1000, 3000];

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const tx = useT();
  const [user, setUser] = useState<BluUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    for (let attempt = 0; ; attempt += 1) {
      try {
        const res = await apiFetch<{ authenticated: boolean; user: BluUser | null }>(
          '/api/bff/auth/me',
          { cache: 'no-store' }
        );
        setUser(res.authenticated && res.user ? res.user : null);
        break;
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          setUser(null);
          break;
        }
        // The server is busy or the connection dropped. The session is still valid, so try again
        // and never sign out someone who is already signed in.
        if (attempt >= RETRY_DELAYS_MS.length) break;
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Purge any legacy pre-pivot tokens that might remain in localStorage.
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('blu_api_token');
        window.localStorage.removeItem('blu_user_profile');
      } catch {
        // ignore restricted storage contexts
      }
    }
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string, remember = true): Promise<BluUser> => {
    const res = await apiFetch<{ status: boolean; user?: BluUser }>('/api/bff/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password, remember }),
    });
    if (!res.user) {
      throw new Error(tx('Authentication succeeded but no account details were returned.'));
    }
    setUser(res.user);
    return res.user;
  }, [tx]);

  const register = useCallback(
    async (payload: {
      first_name: string;
      last_name: string;
      email: string;
      password: string;
      user_type?: 'user' | 'worker';
      account_intent?: 'professional' | 'employer' | 'both';
      contact_number?: string;
      preferred_locale?: 'en' | 'si' | 'ta';
      remember?: boolean;
    }): Promise<BluUser | null> => {
      const res = await apiFetch<{ status: boolean; user?: BluUser }>('/api/bff/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          email: payload.email.trim().toLowerCase(),
        }),
      });
      const created = res.user ?? null;
      if (created) {
        setUser(created);
      }
      return created;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/bff/auth/logout', { method: 'POST' });
    } catch {
      // Clear client state even if request fails.
    }
    setUser(null);
  }, []);

  const authenticated = Boolean(user);
  const token = authenticated ? BFF_SESSION_SENTINEL : null;

  return (
    <AuthContext.Provider
      value={{ user, authenticated, token, loading, login, register, logout, refreshUser }}
    >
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
  return '/dashboard';
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
