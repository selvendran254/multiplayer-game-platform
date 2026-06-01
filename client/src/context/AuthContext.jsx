import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refreshToken'));
  const [loading, setLoading] = useState(true);

  const apiFetch = useCallback(async (path, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers.Authorization = `Bearer ${token}`;

    let res = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (res.status === 401 && refreshToken) {
      const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        localStorage.setItem('token', data.token);
        setToken(data.token);
        headers.Authorization = `Bearer ${data.token}`;
        res = await fetch(`${API_URL}${path}`, { ...options, headers });
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  }, [token, refreshToken]);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    apiFetch('/user/profile')
      .then((data) => setUser({ ...data, id: data.id || data._id }))
      .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('refreshToken'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token, apiFetch]);

  const authSuccess = (data) => {
    localStorage.setItem('token', data.token);
    if (data.refreshToken) {
      localStorage.setItem('refreshToken', data.refreshToken);
      setRefreshToken(data.refreshToken);
    }
    setToken(data.token);
    setUser({ ...data.user, id: data.user.id || data.user._id });
  };

  const login = async (email, password) => {
    const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    authSuccess(data);
    return data;
  };

  const register = async (username, email, password) => {
    const data = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) });
    authSuccess(data);
    return data;
  };

  const logout = async () => {
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const refreshUser = () => apiFetch('/user/profile').then((data) => setUser({ ...data, id: data.id || data._id }));

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, apiFetch, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
