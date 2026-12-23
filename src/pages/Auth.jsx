import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import HeroBg from '../components/HeroBg';
import { Logo } from '../components/ui';
import { PublicBottomNav } from '../components/Layouts';
import { api, friendlyError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

function AuthFrame({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <HeroBg beams={false} />
      <motion.div className="card auth-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Logo />
        <div><h1>{title}</h1>{subtitle && <p className="muted" style={{ marginTop: 6 }}>{subtitle}</p>}</div>
        {children}
        {footer && <p className="muted" style={{ textAlign: 'center', fontSize: '.92rem' }}>{footer}</p>}
      </motion.div>
      <PublicBottomNav />
    </div>
  );
}

function Password({ id, label = 'Password', value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input id={id} className="input" type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} required style={{ paddingRight: 46 }} />
        <button type="button" className="icon-btn" style={{ position: 'absolute', right: 4, top: 5 }} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}

function useSubmit(fn) {
  const [s, setS] = useState({ busy: false, error: '', ok: '' });
  const run = async (e) => {
    e.preventDefault();
    setS({ busy: true, error: '', ok: '' });
    try { const ok = await fn(); setS({ busy: false, error: '', ok: ok || '' }); } catch (err) { setS({ busy: false, error: friendlyError(err), ok: '' }); }
  };
  return [s, run];
}
const Msg = ({ s }) => (<>{s.error && <p className="alert alert-error" role="alert">{s.error}</p>}{s.ok && <p className="alert alert-ok" role="status">{s.ok}</p>}</>);

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [s, submit] = useSubmit(async () => { await login(f); nav(loc.state?.from || '/dashboard', { replace: true }); });
  return (
    <AuthFrame title="Welcome back" subtitle="Sign in to your Medisetu account." footer={<>New here? <Link className="link-btn" to="/register">Create an account</Link></>}>
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <Password id="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />
        <Link to="/forgot-password" className="link-btn" style={{ justifySelf: 'end', fontSize: '.9rem' }}>Forgot password?</Link>
        <Msg s={s} />
        <button className="btn btn-primary btn-lg btn-block" disabled={s.busy}>{s.busy ? <span className="spinner" /> : 'Sign in'}</button>
      </form>
    </AuthFrame>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [s, submit] = useSubmit(async () => { await register(f); nav('/dashboard', { replace: true }); });
  return (
    <AuthFrame title="Create your account" subtitle="Keep history, collections and downloads in one place." footer={<>Already registered? <Link className="link-btn" to="/login">Sign in</Link></>}>
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="name">Name</label><input id="name" className="input" autoComplete="name" required minLength={2} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <Password id="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" />
        <p className="faint" style={{ fontSize: '.85rem', marginTop: -8 }}>At least 8 characters, with a letter and a number.</p>
        <Msg s={s} />
        <button className="btn btn-primary btn-lg btn-block" disabled={s.busy}>{s.busy ? <span className="spinner" /> : 'Create account'}</button>
      </form>
    </AuthFrame>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [s, submit] = useSubmit(async () => { await api('/auth/forgot-password', { method: 'POST', body: { email } }); return 'If that email has an account, a reset link is on its way.'; });
  return (
    <AuthFrame title="Reset your password" subtitle="Enter your email and we will send you a link." footer={<Link className="link-btn" to="/login">Back to sign in</Link>}>
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <Msg s={s} />
        <button className="btn btn-primary btn-lg btn-block" disabled={s.busy}>{s.busy ? <span className="spinner" /> : 'Send reset link'}</button>
      </form>
    </AuthFrame>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const token = params.get('token');
  const [s, submit] = useSubmit(async () => {
    await api('/auth/reset-password', { method: 'POST', body: { token, password } });
    setTimeout(() => nav('/login'), 1500);
    return 'Password updated. Redirecting to sign in…';
  });
  return (
    <AuthFrame title="Choose a new password" footer={<Link className="link-btn" to="/login">Back to sign in</Link>}>
      {!token ? <p className="alert alert-error">This reset link is missing its token. Request a new one.</p> : (
        <form className="form" onSubmit={submit}>
          <Password id="new" label="New password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <Msg s={s} />
          <button className="btn btn-primary btn-lg btn-block" disabled={s.busy}>{s.busy ? <span className="spinner" /> : 'Update password'}</button>
        </form>
      )}
    </AuthFrame>
  );
}

export function VerifyEmail() {
  const [params] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const [state, setState] = useState({ status: 'loading', message: '' });
  useEffect(() => {
    const token = params.get('token');
    if (!token) return setState({ status: 'error', message: 'This verification link is missing its token.' });
    api('/auth/verify-email', { method: 'POST', body: { token } })
      .then(() => { setState({ status: 'ok', message: 'Your email is verified.' }); if (user) refreshUser(); })
      .catch((e) => setState({ status: 'error', message: friendlyError(e) }));
    return undefined;
  }, []); // eslint-disable-line
  return (
    <AuthFrame title="Email verification" footer={<Link className="link-btn" to={user ? '/dashboard' : '/login'}>{user ? 'Go to dashboard' : 'Sign in'}</Link>}>
      {state.status === 'loading' && <p className="row"><span className="spinner" /> Verifying…</p>}
      {state.status === 'ok' && <p className="alert alert-ok" role="status">{state.message}</p>}
      {state.status === 'error' && <p className="alert alert-error" role="alert">{state.message}</p>}
    </AuthFrame>
  );
}
