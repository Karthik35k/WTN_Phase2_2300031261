import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('estatehub_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('estatehub_token') || null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const persist = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    if (newToken && newUser) {
      localStorage.setItem('estatehub_token', newToken);
      localStorage.setItem('estatehub_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('estatehub_token');
      localStorage.removeItem('estatehub_user');
    }
  };

  const refreshUnread = useCallback(async () => {
    if (!localStorage.getItem('estatehub_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/notifications?limit=1');
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data);
        localStorage.setItem('estatehub_user', JSON.stringify(res.data.data));
        refreshUnread();
      } catch {
        persist(null, null);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, []);

  useEffect(() => {
    if (!token) return;
    const interval = setInterval(refreshUnread, 15000);
    return () => clearInterval(interval);
  }, [token, refreshUnread]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    persist(res.data.data.token, res.data.data.user);
    refreshUnread();
    return res.data.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    persist(res.data.data.token, res.data.data.user);
    refreshUnread();
    return res.data.data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    persist(null, null);
    setUnreadCount(0);
  };

  const updateUserLocal = (updated) => {
    setUser(updated);
    localStorage.setItem('estatehub_user', JSON.stringify(updated));
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'agent') return '/dashboard/agent';
    return '/dashboard/customer';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        unreadCount,
        setUnreadCount,
        refreshUnread,
        login,
        register,
        logout,
        updateUserLocal,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
