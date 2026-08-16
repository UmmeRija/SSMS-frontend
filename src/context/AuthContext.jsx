import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCollection } from '../data/db';

const SESSION_KEY = 'smartsociety_session';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [userId, setUserId] = useState(() => localStorage.getItem(SESSION_KEY));

  const user = useMemo(() => {
    if (!userId) return null;
    const users = getCollection('users');
    return users.find((u) => u.id === userId) || null;
  }, [userId]);

  useEffect(() => {
    if (userId) {
      localStorage.setItem(SESSION_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [userId]);

  function login(username, password) {
    const users = getCollection('users');
    const match = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!match) {
      return { ok: false, error: 'Incorrect username or password' };
    }
    setUserId(match.id);
    return { ok: true, user: match };
  }

  function logout() {
    setUserId(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
