import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

const read = () => {
  try { return JSON.parse(localStorage.getItem('mf-theme')) || {}; } catch { return {}; }
};

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState({ theme: 'dark', accent: -1, ...read() });

  // Account preferences win once the user signs in.
  useEffect(() => {
    if (user?.preferences) setPrefs({ theme: user.preferences.theme, accent: user.preferences.accent });
  }, [user?.preferences?.theme, user?.preferences?.accent]); // eslint-disable-line

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = prefs.theme === 'system' ? (mq.matches ? 'dark' : 'light') : prefs.theme;
      root.dataset.theme = resolved;
      root.style.setProperty('--h', Math.max(0, prefs.accent));
      root.dataset.accent = prefs.accent < 0 ? 'mono' : 'color';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#000000' : '#f6f6f9');
      root.style.colorScheme = resolved;
    };
    apply();
    try { localStorage.setItem('mf-theme', JSON.stringify(prefs)); } catch { /* private mode */ }
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [prefs]);

  return <ThemeContext.Provider value={{ ...prefs, setPrefs }}>{children}</ThemeContext.Provider>;
}
