import { createContext, useContext, useEffect, useState } from 'react';
import api, { clearToken, getToken, setToken } from './api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api.get('/admin/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, remember) => {
    const { data } = await api.post('/admin/login', { email, password });
    setToken(data.token, remember);
    setUser(data.user);
  };

  const logout = async () => {
    try { await api.post('/admin/logout'); } catch { /* ignore */ }
    clearToken();
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
