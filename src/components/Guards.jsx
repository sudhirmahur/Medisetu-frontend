import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppShell, PublicLayout } from './Layouts';

const Splash = () => <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><span className="spinner" aria-label="Loading" /></div>;

export function RequireAuth() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Splash />;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return <AppShell />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

/** Pages like /media work for guests (public layout) and members (app shell). */
export function AdaptiveLayout() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <AppShell /> : <PublicLayout />;
}

export function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
