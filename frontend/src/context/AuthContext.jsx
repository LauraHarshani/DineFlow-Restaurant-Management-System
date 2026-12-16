import { createContext, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'dineflow_auth_session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore saved session from localStorage; default to logged-out state
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return { user: null, token: null };
      const parsed = JSON.parse(saved);
      return parsed?.user ? parsed : { user: null, token: null };
    } catch {
      return { user: null, token: null };
    }
  });

  const login = (userData, token = 'sprint1-local-token') => {
    const nextSession = { user: userData, token };
    setSession(nextSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
  };

  const logout = () => {
    setSession({ user: null, token: null });
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.user),
      login,
      logout,
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}