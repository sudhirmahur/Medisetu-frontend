import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, restoreSession, setAccessToken, setAuthLostHandler } from '../lib/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthLostHandler(() => setUser(null));
    restoreSession()
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const applySession = useCallback((data) => { setAccessToken(data.accessToken); setUser(data.user); return data.user; }, []);

  const value = useMemo(() => ({
    user, loading, setUser,
    login: async (body) => applySession((await api('/auth/login', { method: 'POST', body })).data),
    register: async (body) => applySession((await api('/auth/register', { method: 'POST', body })).data),
    logout: async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { setAccessToken(null); setUser(null); } },
    logoutAll: async () => { await api('/auth/logout-all', { method: 'POST' }); setAccessToken(null); setUser(null); },
    refreshUser: async () => { const r = await api('/users/me'); setUser(r.data.user); return r.data.user; },
  }), [user, loading, applySession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
