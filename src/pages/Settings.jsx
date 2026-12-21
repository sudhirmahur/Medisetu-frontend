import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, friendlyError, setAccessToken } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Modal, Toggle, useFetch } from '../components/ui';
import { formatDate } from '../lib/format';

const ACCENTS = [-1, 262, 200, 150, 30, 330];
const TABS = ['Account', 'Appearance', 'Privacy', 'Preferences'];

export default function Settings() {
  const { user, setUser, logout, logoutAll } = useAuth();
  const theme = useTheme();
  const toast = useToast();
  const nav = useNavigate();
  const [tab, setTab] = useState('Account');
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatarUrl || '');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [del, setDel] = useState({ open: false, password: '' });
  const sessions = useFetch(() => api('/users/me/sessions').then((r) => r.data.sessions), []);
  const p = user.preferences;

  const guard = async (fn, ok) => { try { await fn(); if (ok) toast.success(ok); } catch (e) { toast.error(friendlyError(e)); } };
  const patch = (body, ok = 'Saved.') => guard(async () => { const r = await api('/users/me', { method: 'PATCH', body }); setUser(r.data.user); }, ok);
  const pref = (k, v) => patch({ preferences: { [k]: v } }, null);

  const savePassword = (e) => { e.preventDefault(); guard(async () => { const r = await api('/users/me/password', { method: 'PATCH', body: pw }); setAccessToken(r.data.accessToken); setPw({ currentPassword: '', newPassword: '' }); }, 'Password updated. Other devices were signed out.'); };
  const removeAccount = (e) => { e.preventDefault(); guard(async () => { await api('/users/me', { method: 'DELETE', body: { password: del.password } }); await logout().catch(() => {}); nav('/'); }); };
  const everywhere = () => guard(async () => { await logoutAll(); nav('/login'); });

  return (
    <>
      <div className="page-head"><h1>Settings</h1><p>Manage your profile and preferences.</p></div>
      <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === 'Account' && (
        <div className="two-col">
          <form className="card form" onSubmit={(e) => { e.preventDefault(); patch({ name, avatarUrl: avatar }); }}>
            <h2 className="card-title">Profile</h2>
            <div className="field"><label htmlFor="s-name">Name</label><input id="s-name" className="input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required /></div>
            <div className="field"><label htmlFor="s-email">Email</label><input id="s-email" className="input" value={user.email} disabled /></div>
            <div className="field"><label htmlFor="s-av">Profile picture URL</label><input id="s-av" className="input" type="url" placeholder="https://…" value={avatar} onChange={(e) => setAvatar(e.target.value)} /></div>
            <button className="btn btn-primary">Save changes</button>
          </form>
          <form className="card form" onSubmit={savePassword}>
            <h2 className="card-title">Change password</h2>
            <div className="field"><label htmlFor="s-cur">Current password</label><input id="s-cur" className="input" type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
            <div className="field"><label htmlFor="s-new">New password</label><input id="s-new" className="input" type="password" autoComplete="new-password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
            <button className="btn">Update password</button>
          </form>
        </div>
      )}

      {tab === 'Appearance' && (
        <div className="card">
          <div className="setting-row"><div><b>Theme</b><small>Choose how Medisetu looks.</small></div>
            <select className="select" style={{ width: 160 }} aria-label="Theme" value={p.theme} onChange={(e) => { theme.setPrefs({ ...theme, theme: e.target.value }); pref('theme', e.target.value); }}>
              <option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option>
            </select></div>
          <div className="setting-row"><div><b>Accent color</b><small>Used for buttons and highlights.</small></div>
            <div className="swatches">{ACCENTS.map((h) => (
              <button key={h} aria-label={h < 0 ? 'Monochrome accent' : `Accent hue ${h}`} className={`swatch ${p.accent === h ? 'on' : ''}`} style={{ background: h < 0 ? 'linear-gradient(135deg,#fff,#555)' : `linear-gradient(135deg, hsl(${h} 88% 66%), hsl(${h - 48} 92% 60%))` }} onClick={() => { theme.setPrefs({ ...theme, accent: h }); pref('accent', h); }} />
            ))}</div></div>
        </div>
      )}

      {tab === 'Privacy' && (
        <>
          <div className="card">
            <div className="setting-row"><div><b>Save history</b><small>Keep a list of links you process.</small></div><Toggle label="Save history" checked={p.saveHistory} onChange={(v) => pref('saveHistory', v)} /></div>
            <div className="setting-row"><div><b>Data retention</b><small>Informational. Delete history anytime from the History page.</small></div>
              <select className="select" style={{ width: 160 }} aria-label="Data retention" value={p.retentionDays} onChange={(e) => pref('retentionDays', Number(e.target.value))}>
                <option value={30}>30 days</option><option value={90}>90 days</option><option value={365}>1 year</option><option value={0}>Keep until deleted</option>
              </select></div>
          </div>
          <div className="card">
            <h2 className="card-title">Signed-in devices</h2>
            <div className="list">{sessions.data?.map((s) => <div key={s.id} className="list-item"><span className="grow"><b>{(s.userAgent || 'Unknown device').slice(0, 60)}</b><small>Since {formatDate(s.createdAt, true)}</small></span></div>)}</div>
            <button className="btn" style={{ marginTop: 14 }} onClick={everywhere}>Sign out of all devices</button>
          </div>
          <div className="card">
            <h2 className="card-title">Delete account</h2>
            <p className="muted" style={{ marginBottom: 14 }}>Permanently deletes your account, history, library and download records. This cannot be undone.</p>
            <button className="btn btn-danger" onClick={() => setDel({ open: true, password: '' })}>Delete my account</button>
          </div>
          <Modal open={del.open} onClose={() => setDel({ open: false, password: '' })} title="Delete your account?">
            <form className="form" onSubmit={removeAccount}>
              <p className="muted">Enter your password to confirm.</p>
              <input className="input" type="password" aria-label="Password" autoComplete="current-password" required value={del.password} onChange={(e) => setDel({ ...del, password: e.target.value })} />
              <div className="row" style={{ justifyContent: 'flex-end' }}><button type="button" className="btn" onClick={() => setDel({ open: false, password: '' })}>Cancel</button><button className="btn btn-primary">Delete account</button></div>
            </form>
          </Modal>
        </>
      )}

      {tab === 'Preferences' && (
        <div className="card">
          <div className="setting-row"><div><b>Default language</b></div><select className="select" style={{ width: 160 }} aria-label="Language" value={p.language} onChange={(e) => pref('language', e.target.value)}><option value="en">English</option><option value="hi">हिन्दी (soon)</option></select></div>
          <div className="setting-row"><div><b>Library view</b></div><select className="select" style={{ width: 160 }} aria-label="Default view" value={p.defaultView} onChange={(e) => pref('defaultView', e.target.value)}><option value="grid">Grid</option><option value="list">List</option></select></div>
          <div className="setting-row"><div><b>Notifications</b><small>Email updates about your account.</small></div><Toggle label="Notifications" checked={p.notifications} onChange={(v) => pref('notifications', v)} /></div>
          <div className="setting-row"><div><b>Download behavior</b><small>Browsers decide the save location.</small></div><select className="select" style={{ width: 160 }} aria-label="Download behavior" value={p.downloadBehavior} onChange={(e) => pref('downloadBehavior', e.target.value)}><option value="ask">Ask each time</option><option value="auto">Start immediately</option></select></div>
        </div>
      )}
    </>
  );
}
