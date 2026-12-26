import React, { createContext, useCallback, useContext, useState } from 'react';
import { loadSession, saveSession } from '../services/storage';
import type { AuthSession } from '../types';
import { generateId } from '../utils/format';

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  signInDemo: () => void;
  signIn: (email: string, name?: string) => void;
  registerDemo: (name: string, email: string, businessName?: string) => void;
  signOut: () => void;
  updateProfileSession: (name: string, email: string, role: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Public Demonstration Authentication Context.
 * Intentionally stores zero passwords or private credentials in browser storage.
 * For production multi-user deployments, replace these methods with Firebase Auth,
 * Supabase Auth, or a server-verified session API.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());

  const persist = useCallback((next: AuthSession | null) => {
    setSession(next);
    saveSession(next);
  }, []);

  const signInDemo = useCallback(() => {
    persist({
      userId: 'demo_owner',
      name: 'Ibrahim Musa',
      email: 'demo@bizflow.example',
      role: 'Managing Director',
      isDemo: true,
      signedInAt: new Date().toISOString(),
    });
  }, [persist]);

  const signIn = useCallback(
    (email: string, name?: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const derivedName =
        name?.trim() ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      persist({
        userId: generateId('user'),
        name: derivedName || 'Business Owner',
        email: cleanEmail,
        role: 'Business Owner',
        isDemo: true,
        signedInAt: new Date().toISOString(),
      });
    },
    [persist]
  );

  const registerDemo = useCallback(
    (name: string, email: string) => {
      persist({
        userId: generateId('user'),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'Founder',
        isDemo: true,
        signedInAt: new Date().toISOString(),
      });
    },
    [persist]
  );

  const updateProfileSession = useCallback(
    (name: string, email: string, role: string) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next: AuthSession = { ...prev, name, email, role };
        saveSession(next);
        return next;
      });
    },
    []
  );

  const signOut = useCallback(() => {
    persist(null);
  }, [persist]);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        signInDemo,
        signIn,
        registerDemo,
        signOut,
        updateProfileSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
