import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Film, Music, Image as ImageIcon, FileText, Link2, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export function Logo({ to = '/', size = 34 }) {
  return (
    <Link to={to} className="logo" aria-label="Medisetu home">
      <img src="/logo-mark.png" alt="" className="logo-img" style={{ height: size }} />
      <span className="logo-text">MEDISETU</span>
    </Link>
  );
}

export function ThemeToggle() {
  const t = useTheme();
  const { user, setUser } = useAuth();
  const dark = (document.documentElement.dataset.theme || 'dark') === 'dark';
  const set = (theme) => {
    t.setPrefs({ ...t, theme });
    if (user) api('/users/me', { method: 'PATCH', body: { preferences: { theme } } }).then((r) => setUser(r.data.user)).catch(() => {});
  };
  return (
    <div className="theme-toggle" role="group" aria-label="Theme">
      <button className={!dark ? 'on' : ''} aria-label="Light theme" aria-pressed={!dark} onClick={() => set('light')}><Sun size={15} /></button>
      <button className={dark ? 'on' : ''} aria-label="Dark theme" aria-pressed={dark} onClick={() => set('dark')}><Moon size={15} /></button>
    </div>
  );
}

export const categoryIcon = { video: Film, audio: Music, image: ImageIcon, document: FileText, other: Link2 };

export function Thumb({ src, category = 'other', className = 'thumb-sm', size = 18, children }) {
  const [bad, setBad] = useState(false);
  const Icon = categoryIcon[category] || Link2;
  useEffect(() => { setBad(false); }, [src]);
  if (src && !bad) return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={className} onError={() => setBad(true)} />;
  return <div className={className}><Icon size={size} />{children}</div>;
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="empty">
      {Icon && <Icon size={36} />}
      <h3 style={{ color: 'var(--text)', fontSize: '1.15rem' }}>{title}</h3>
      {text && <p style={{ maxWidth: 380 }}>{text}</p>}
      {action}
    </div>
  );
}

export const SkeletonList = ({ rows = 4, height = 64 }) => (
  <div className="list" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" style={{ height }} />)}
  </div>
);

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="modal" role="dialog" aria-modal="true" aria-label={title} initial={{ y: 24, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 16, opacity: 0 }}>
            <h2 style={{ fontSize: '1.3rem' }}>{title}</h2>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Pager({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="pager">
      <button className="btn btn-sm" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
      <span>Page {pagination.page} of {pagination.pages}</span>
      <button className="btn btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
    </div>
  );
}

export const Toggle = ({ checked, onChange, label }) => (
  <span className="toggle">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
    <i />
  </span>
);

export function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

/** Small data-loading hook: { data, loading, error, reload } */
export function useFetch(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then((data) => live && setState({ data, loading: false, error: null }))
      .catch((error) => live && setState({ data: null, loading: false, error }));
    return () => { live = false; };
  }, [...deps, tick]); // eslint-disable-line
  return { ...state, reload: () => setTick((t) => t + 1) };
}
