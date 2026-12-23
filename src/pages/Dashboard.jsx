import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link2, Bookmark, Download, CheckCircle2, MailWarning, Plug, ArrowRight } from 'lucide-react';
import { api, friendlyError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Empty, SkeletonList, Thumb, useFetch } from '../components/ui';
import { formatBytes, formatDate, timeAgo } from '../lib/format';

const Stat = ({ icon: I, n, label, i }) => (
  <motion.div className="card stat" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
    <span className="ico"><I size={20} /></span><b>{n ?? '–'}</b><span>{label}</span>
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const stats = useFetch(() => api('/users/me/stats').then((r) => r.data), []);
  const history = useFetch(() => api('/history', { query: { limit: 5 } }), []);
  const dls = useFetch(() => api('/downloads', { query: { limit: 4 } }), []);
  const sources = useFetch(() => api('/media/supported-sources').then((r) => r.data.sources), []);
  const s = stats.data;
  const max = Math.max(1, ...(s?.week || []).map((d) => d.count));

  const resend = async () => { try { await api('/auth/resend-verification', { method: 'POST' }); toast.success('Verification email sent.'); } catch (e) { toast.error(friendlyError(e)); } };

  return (
    <>
      <div className="page-head"><h1>Dashboard</h1><p>Your media activity at a glance.</p></div>
      {!user.isVerified && (
        <div className="alert alert-warn row spread"><span className="row"><MailWarning size={18} />Verify your email to secure your account.</span><button className="btn btn-sm" onClick={resend}>Resend email</button></div>
      )}
      <div className="bento-dash">
        <Stat i={0} icon={Link2} n={s?.processed} label="Links processed" />
        <Stat i={1} icon={Bookmark} n={s?.saved} label="Saved media" />
        <Stat i={2} icon={Download} n={s?.downloads} label="Downloads" />
        <Stat i={3} icon={CheckCircle2} n={s?.completed} label="Completed" />

        <div className="card span-2 span-3">
          <h2 className="card-title">Usage this week</h2>
          <div className="bars" role="img" aria-label="Links processed per day for the last 7 days">
            {(s?.week || Array.from({ length: 7 }, () => ({ count: 0, date: '' }))).map((d, i) => (
              <div className="bar" key={d.date || i} title={`${d.count} on ${d.date}`}>
                <motion.i initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.1 + i * 0.05 }} style={{ height: `${Math.max(4, (d.count / max) * 100)}%` }} />
                <span>{d.date ? new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' }) : ''}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Account</h2>
          <div className="stack" style={{ fontSize: '.92rem' }}>
            <div><small className="faint">Email</small><div style={{ wordBreak: 'break-all' }}>{user.email}</div></div>
            <div><small className="faint">Member since</small><div>{formatDate(user.createdAt)}</div></div>
            <span className={`badge ${user.isVerified ? 'badge-ok' : 'badge-warn'}`} style={{ justifySelf: 'start' }}>{user.isVerified ? 'Email verified' : 'Not verified'}</span>
          </div>
        </div>

        <div className="card span-2 span-2">
          <h2 className="card-title">Recent activity <Link to="/history" className="link-btn" style={{ fontSize: '.85rem' }}>View all</Link></h2>
          {history.loading ? <SkeletonList rows={3} height={56} /> : history.data?.data.length ? (
            <div className="list">
              {history.data.data.map((h) => (
                <Link key={h.id} to={`/media?link=${encodeURIComponent(h.originalUrl)}`} className="list-item">
                  <Thumb src={h.media?.thumbnail} category={h.media?.category} />
                  <span className="grow"><b>{h.title || h.originalUrl}</b><small>{h.action} · {h.source} · {timeAgo(h.createdAt)}</small></span>
                  <ArrowRight size={16} className="faint" />
                </Link>
              ))}
            </div>
          ) : <Empty icon={Link2} title="No activity yet" text="Inspect your first link to see it here." action={<Link className="btn btn-primary btn-sm" to="/media">Inspect a link</Link>} />}
        </div>

        <div className="card span-2 span-2">
          <h2 className="card-title">Recent downloads <Link to="/downloads" className="link-btn" style={{ fontSize: '.85rem' }}>View all</Link></h2>
          {dls.loading ? <SkeletonList rows={3} height={56} /> : dls.data?.data.length ? (
            <div className="list">
              {dls.data.data.map((d) => (
                <div key={d.id} className="list-item">
                  <Thumb src={d.media?.thumbnail} />
                  <span className="grow"><b>{d.fileName}</b><small>{formatBytes(d.sizeBytes)} · {timeAgo(d.createdAt)}</small></span>
                  <span className={`badge ${d.status === 'completed' ? 'badge-ok' : d.status === 'failed' ? 'badge-bad' : ''}`}>{d.status}</span>
                </div>
              ))}
            </div>
          ) : <Empty icon={Download} title="No downloads yet" text="Permitted files you save will appear here." />}
        </div>

        <div className="card span-4">
          <h2 className="card-title"><span className="row"><Plug size={18} />Available integrations</span></h2>
          <div className="row">
            {sources.data?.filter((x) => x.enabled).map((x) => <span key={x.id} className="badge">{x.name}{x.canDownloadFiles ? ' · files' : ' · preview'}</span>)}
            {sources.loading && <span className="spinner" />}
          </div>
        </div>
      </div>
    </>
  );
}
