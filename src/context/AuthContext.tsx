import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '../services/api';
import * as api from '../services/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  forgot: (email: string) => Promise<string>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

const STORAGE_KEY = 'somnguard_user';
const TOKEN_KEY = 'somnguard_token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: User = JSON.parse(raw);
        if (parsed?.email) setUser(parsed);
      }
    } catch { /* ignore */ }
    setIsInitializing(false);
  }, []);

  const persist = useCallback((u: User | null) => {
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      if (u.token) localStorage.setItem(TOKEN_KEY, u.token);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const u = await api.loginApi(email, password);
    setUser(u);
    persist(u);
  }, [persist]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const u = await api.registerApi(name, email, password);
    // auto-login tras registro para demo; si prefieres que solo cree cuenta, comenta las dos líneas
    setUser(u);
    persist(u);
  }, [persist]);

  const forgot = useCallback(async (email: string) => {
    const res = await api.forgotPasswordApi(email);
    return res.message;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    persist(null);
  }, [persist]);

  const value = useMemo<AuthState>(() => ({
    user,
    isAuthenticated: !!user,
    isInitializing,
    login,
    register,
    forgot,
    logout,
  }), [user, isInitializing, login, register, forgot, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
