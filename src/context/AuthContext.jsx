import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, restoreSession, setAccessToken, setAuthLostHandler } from '../lib/api';

const AuthContext = createContext(null);
const hasHint = () => { try { return localStorage.getItem('mf-session') === '1'; } catch { return false; } };
const setHint = (on) => { try { on ? localStorage.setItem('mf-session', '1') : localStorage.removeItem('mf-session'); } catch { /* private mode */ } };
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthLostHandler(() => { setHint(false); setUser(null); });
    // Only try to restore a session if this browser has signed in before (avoids a pointless 401 for guests).
    if (!hasHint()) { setLoading(false); return; }
    restoreSession()
      .then((d) => setUser(d.user))
      .catch((err) => {
        // Only a real 401/403 means "signed out". Rate limits or a flaky network must not log the person out.
        if (err?.status === 401 || err?.status === 403) setHint(false);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const applySession = useCallback((data) => { setAccessToken(data.accessToken); setHint(true); setUser(data.user); return data.user; }, []);

  const value = useMemo(() => ({
    user, loading, setUser,
    login: async (body) => applySession((await api('/auth/login', { method: 'POST', body })).data),
    register: async (body) => applySession((await api('/auth/register', { method: 'POST', body })).data),
    logout: async () => { try { await api('/auth/logout', { method: 'POST' }); } finally { setAccessToken(null); setHint(false); setUser(null); } },
    logoutAll: async () => { await api('/auth/logout-all', { method: 'POST' }); setAccessToken(null); setHint(false); setUser(null); },
    refreshUser: async () => { const r = await api('/users/me'); setUser(r.data.user); return r.data.user; },
  }), [user, loading, applySession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
