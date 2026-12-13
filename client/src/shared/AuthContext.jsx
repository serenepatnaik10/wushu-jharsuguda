import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from './api.js';

const AuthContext = createContext({
  user: null,
  loading: true,
  hasPermission: () => false,
  hasAnyPermission: () => false,
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {}
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest('/api/auth/me');
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  };

  const hasPermission = useCallback(
    (perm) => Boolean(user?.permissions?.includes(perm)),
    [user]
  );

  const hasAnyPermission = useCallback(
    (perms) => perms.some((p) => Boolean(user?.permissions?.includes(p))),
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, hasPermission, hasAnyPermission, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
