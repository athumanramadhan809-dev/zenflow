import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'zenflow_auth_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setUser(parsed.user || null);
        setToken(parsed.token || null);
      }
    } catch (err) {
      console.error('Failed to restore session:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistSession = (nextUser, nextToken) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: nextUser, token: nextToken })
      );
    } catch (err) {
      console.error('Failed to persist session:', err);
    }
  };

  const loginUser = (userData, authToken = 'zenflow-session-token') => {
    const normalizedUser = {
      ...userData,
      id: userData?._id || userData?.id || '',
      role: userData?.role || 'Member',
      phone: userData?.phone || '',
      location: userData?.location || '',
      gender: userData?.gender || 'Unspecified',
      avatar: userData?.avatar || '',
    };
    setUser(normalizedUser);
    setToken(authToken);
    persistSession(normalizedUser, authToken);
  };

  const updateUserProfile = (profileUpdates) => {
    setUser((prev) => {
      if (!prev) return null;
      const { role: _ignoredRole, ...safeUpdates } = profileUpdates || {};
      const updated = { ...prev, ...safeUpdates };
      persistSession(updated, token);
      return updated;
    });
  };

  const updateUserRole = (newRole) => {
    setUser((prev) => {
      if (!prev || prev.role !== 'Admin') return prev;
      const updated = { ...prev, role: newRole };
      persistSession(updated, token);
      return updated;
    });
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        isAuthenticated: Boolean(user && token),
        loading,
        loginUser,
        updateUserProfile,
        updateUserRole,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}