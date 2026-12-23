import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Link2, Download, Library, User, History, Settings, Shield, Users, Plug, BarChart3, ScrollText, Flag, Menu, LogOut, LayoutDashboard, ArrowRight, Sparkles, Tag, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo, ThemeToggle } from './ui';

/* ---------- Public ---------- */
const navItems = [['/', 'Home'], ['/features', 'Features'], ['/how-it-works', 'How It Works'], ['/pricing', 'Pricing'], ['/about', 'About'], ['/contact', 'Contact']];

function Navbar() {
  const { user } = useAuth();
  const cls = ({ isActive }) => (isActive ? 'active' : '');
  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main">
        <Logo />
        <div className="nav-links">{navItems.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}</div>
        <div className="nav-actions">
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard" className="btn btn-light btn-sm">Dashboard <ArrowRight size={14} /></Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm hide-sm">Login</Link>
              <Link to="/register" className="btn btn-light btn-sm">Sign Up <ArrowRight size={14} /></Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

const publicTabs = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/features', label: 'Features', icon: Sparkles },
  { to: '/media', label: 'Inspect', icon: Link2 },
  { to: '/pricing', label: 'Pricing', icon: Tag },
];
export function PublicBottomNav() {
  const { user } = useAuth();
  const last = user ? { to: '/dashboard', label: 'Account', icon: User } : { to: '/login', label: 'Login', icon: LogIn };
  return (
    <nav className="bottom-nav public-bottom" aria-label="Primary">
      {[...publicTabs, last].map(({ to, label, icon: I, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}><I size={21} />{label}</NavLink>
      ))}
    </nav>
  );
}

const PageLoading = () => <div style={{ minHeight: '40vh', display: 'grid', placeItems: 'center' }}><span className="spinner" aria-label="Loading" /></div>;

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>Connect. Organize. Experience.</p>
            <p>Preview, organize and manage media from supported and authorized sources.</p>
          </div>
          <div><h4>Product</h4><Link to="/features">Features</Link><Link to="/how-it-works">How It Works</Link><Link to="/pricing">Pricing</Link></div>
          <div><h4>Company</h4><Link to="/about">About Us</Link><Link to="/contact">Contact</Link></div>
          <div><h4>Support</h4><Link to="/faq">Help Center</Link><Link to="/contact">Privacy Policy</Link><Link to="/contact">Terms of Use</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Medisetu. All rights reserved.</span><span>Only save files you own or have permission to download.</span></div>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="public">
      <Navbar />
      <main><Suspense fallback={<PageLoading />}><Outlet /></Suspense></main>
      <Footer />
      <PublicBottomNav />
    </div>
  );
}

/* ---------- App shell ---------- */
export const userNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/media', label: 'Media', icon: Link2 },
  { to: '/downloads', label: 'Downloads', icon: Download },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];
const adminNav = [
  { to: '/admin/dashboard', label: 'Overview', icon: Shield },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/integrations', label: 'Integrations', icon: Plug },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/logs', label: 'Logs', icon: ScrollText },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
];
const mobileTabs = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/media', label: 'Media', icon: Link2 },
  { to: '/downloads', label: 'Downloads', icon: Download },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/settings', label: 'Profile', icon: User },
];

function NavList({ items, onClick }) {
  return items.map(({ to, label, icon: I }) => (
    <NavLink key={to} to={to} onClick={onClick} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><I size={19} />{label}</NavLink>
  ));
}

export function AppShell() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { setDrawer(false); window.scrollTo(0, 0); }, [pathname]);
  const isAdmin = user?.role === 'admin';
  const signOut = async () => { await logout(); nav('/'); };

  const sideContent = (onClick) => (
    <>
      <div style={{ padding: '4px 8px 16px' }}><Logo to="/dashboard" /></div>
      <NavList items={userNav} onClick={onClick} />
      {isAdmin && (<><div className="side-label">Admin</div><NavList items={adminNav} onClick={onClick} /></>)}
      <div style={{ flex: 1 }} />
      <button className="side-link" style={{ background: 'none', border: 0, width: '100%' }} onClick={signOut}><LogOut size={19} />Sign out</button>
    </>
  );

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Sidebar">{sideContent()}</aside>
      <AnimatePresence>
        {drawer && <motion.div key="drawer-back" className="drawer-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />}
        {drawer && <motion.aside key="drawer" className="drawer" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'tween', duration: 0.22 }} aria-label="Menu">{sideContent(() => setDrawer(false))}</motion.aside>}
      </AnimatePresence>
      <div className="app-main">
        <header className="topbar">
          <div className="row">
            <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu size={22} /></button>
            <span className="muted" style={{ fontWeight: 600 }}>Hi, {user?.name?.split(' ')[0]}</span>
          </div>
          <div className="row"><ThemeToggle />
            <Link to="/settings" aria-label="Profile and settings" className="avatar">
              {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : user?.name?.[0]?.toUpperCase()}
            </Link></div>
        </header>
        <motion.main key={pathname} className="content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
        </motion.main>
      </div>
      <nav className="bottom-nav" aria-label="Primary">
        {mobileTabs.map(({ to, label, icon: I }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `bn-item ${isActive ? 'active' : ''}`}><I size={22} />{label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
