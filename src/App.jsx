import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AdaptiveLayout, GuestOnly, RequireAdmin, RequireAuth } from './components/Guards';
import { PublicLayout } from './components/Layouts';
import Home from './pages/Home';
import { About, Contact, Faq, Features, HowItWorks, PricingPage } from './pages/Static';
import { ForgotPassword, Login, Register, ResetPassword, VerifyEmail } from './pages/Auth';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Media = lazy(() => import('./pages/Media'));
const Downloads = lazy(() => import('./pages/Downloads'));
const Library = lazy(() => import('./pages/Library'));
const History = lazy(() => import('./pages/History'));
const Settings = lazy(() => import('./pages/Settings'));

const named = (name) => lazy(() => import('./pages/admin/Admin').then((m) => ({ default: m[name] })));
const AdminDashboard = named('AdminDashboard'), AdminUsers = named('AdminUsers'), AdminIntegrations = named('AdminIntegrations'),
  AdminAnalytics = named('AdminAnalytics'), AdminLogs = named('AdminLogs'), AdminReports = named('AdminReports');

const Loading = () => <div style={{ minHeight: '40vh', display: 'grid', placeItems: 'center' }}><span className="spinner" aria-label="Loading" /></div>;
const NotFound = () => (
  <div className="container page-top" style={{ textAlign: 'center', paddingBottom: 80 }}>
    <h1 style={{ fontSize: '4rem' }}>404</h1><p className="muted" style={{ margin: '12px 0 24px' }}>That page does not exist.</p>
    <a className="btn btn-primary" href="/">Go home</a>
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <AnimatePresence mode="wait">
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/features" element={<Features />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<Faq />} />
          </Route>

          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Works for guests too (public layout) and members (app shell) */}
          <Route element={<AdaptiveLayout />}><Route path="/media" element={<Media />} /></Route>

          <Route element={<RequireAuth />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/downloads" element={<Downloads />} />
            <Route path="/library" element={<Library />} />
            <Route path="/history" element={<History />} />
            <Route path="/profile" element={<Navigate to="/settings" replace />} />
            <Route path="/settings" element={<Settings />} />
            <Route element={<RequireAdmin />}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/integrations" element={<AdminIntegrations />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/logs" element={<AdminLogs />} />
              <Route path="/admin/reports" element={<AdminReports />} />
            </Route>
          </Route>

          <Route element={<PublicLayout />}><Route path="*" element={<NotFound />} /></Route>
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
