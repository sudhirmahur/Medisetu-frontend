import { useState } from 'react';
import { Users, Activity, CheckCircle2, XCircle, Clock, UserCheck } from 'lucide-react';
import { api, friendlyError } from '../../lib/api';
import { Empty, Pager, SkeletonList, Toggle, useDebounced, useFetch } from '../../components/ui';
import { useToast } from '../../context/ToastContext';
import { formatDate, timeAgo } from '../../lib/format';

const Tile = ({ icon: I, n, label }) => (<div className="card stat"><span className="ico"><I size={20} /></span><b>{n ?? '–'}</b><span>{label}</span></div>);

export function AdminDashboard() {
  const { data, loading } = useFetch(() => api('/admin/dashboard').then((r) => r.data), []);
  return (
    <>
      <div className="page-head"><h1>Admin overview</h1><p>Platform health and activity.</p></div>
      <div className="bento-dash">
        <Tile icon={Users} n={data?.totalUsers} label="Registered users" />
        <Tile icon={UserCheck} n={data?.activeUsers} label="Active (7 days)" />
        <Tile icon={Activity} n={data?.totalRequests} label="Processed requests" />
        <Tile icon={Clock} n={data ? `${data.avgLatencyMs} ms` : null} label="Avg API response" />
        <Tile icon={CheckCircle2} n={data?.successful} label="Successful" />
        <Tile icon={XCircle} n={data?.failed} label="Failed" />
        <div className="card span-4 span-2">
          <h2 className="card-title">Recent activity</h2>
          {loading ? <SkeletonList rows={4} height={44} /> : (
            <div className="list">{data.recent.map((r) => (
              <div key={r.id} className="list-item"><span className="grow"><b>{r.event}</b><small>{r.user?.email || 'guest'} · {timeAgo(r.timestamp)}</small></span><span className={`badge ${r.status === 'success' ? 'badge-ok' : 'badge-bad'}`}>{r.status}</span></div>
            ))}</div>
          )}
        </div>
      </div>
    </>
  );
}

export function AdminUsers() {
  const toast = useToast();
  const [f, setF] = useState({ q: '', status: '', role: '' });
  const [page, setPage] = useState(1);
  const q = useDebounced(f.q);
  const { data, loading, reload } = useFetch(() => api('/admin/users', { query: { ...f, q, page, limit: 15 } }), [q, f.status, f.role, page]);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  const update = async (u, body) => { try { await api(`/admin/users/${u.id}/status`, { method: 'PATCH', body }); toast.success('User updated.'); reload(); } catch (e) { toast.error(friendlyError(e)); } };
  return (
    <>
      <div className="page-head"><h1>Users</h1><p>Search, suspend and manage roles.</p></div>
      <div className="toolbar">
        <input className="input grow-2" placeholder="Search name or email" aria-label="Search users" value={f.q} onChange={set('q')} />
        <select className="select" aria-label="Status" value={f.status} onChange={set('status')}><option value="">Any status</option><option value="active">Active</option><option value="suspended">Suspended</option></select>
        <select className="select" aria-label="Role" value={f.role} onChange={set('role')}><option value="">Any role</option><option value="user">User</option><option value="admin">Admin</option></select>
      </div>
      <div className="card">
        {loading ? <SkeletonList rows={5} height={44} /> : !data.data.length ? <Empty title="No users match" /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Last login</th><th /></tr></thead>
            <tbody>{data.data.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}{!u.isVerified && <span className="badge badge-warn" style={{ marginLeft: 8 }}>unverified</span>}</td>
                <td><select className="select" style={{ minHeight: 34, width: 100 }} aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => update(u, { role: e.target.value })}><option>user</option><option>admin</option></select></td>
                <td><span className={`badge ${u.status === 'active' ? 'badge-ok' : 'badge-bad'}`}>{u.status}</span></td>
                <td>{formatDate(u.createdAt)}</td><td>{u.lastLoginAt ? timeAgo(u.lastLoginAt) : '—'}</td>
                <td>{u.status === 'active' ? <button className="btn btn-sm btn-danger" onClick={() => update(u, { status: 'suspended' })}>Suspend</button> : <button className="btn btn-sm" onClick={() => update(u, { status: 'active' })}>Activate</button>}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </div>
      <Pager pagination={data?.pagination} onPage={setPage} />
    </>
  );
}

export function AdminIntegrations() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => api('/admin/integrations').then((r) => r.data.integrations), []);
  const toggle = async (i, enabled) => { try { await api(`/admin/integrations/${i.id}`, { method: 'PATCH', body: { enabled } }); reload(); } catch (e) { toast.error(friendlyError(e)); } };
  const H = { healthy: 'badge-ok', degraded: 'badge-bad', idle: '' };
  return (
    <>
      <div className="page-head"><h1>Integrations</h1><p>Turn sources on or off and watch their health.</p></div>
      {loading ? <SkeletonList rows={6} height={72} /> : (
        <div className="list">{data.map((i) => (
          <div key={i.id} className="card row spread" style={{ padding: 16 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="row"><b>{i.name}</b><span className="badge">{i.kind}</span><span className={`badge ${H[i.health]}`}>{i.health}</span></div>
              <small className="muted">{i.requests} requests · {i.errorCount || 0} errors · avg {i.avgLatencyMs} ms{i.lastError ? ` · last error: ${i.lastError}` : ''}</small>
            </div>
            <Toggle label={`Enable ${i.name}`} checked={i.enabled} onChange={(v) => toggle(i, v)} />
          </div>))}</div>
      )}
    </>
  );
}

export function AdminAnalytics() {
  const { data, loading } = useFetch(() => api('/admin/analytics').then((r) => r.data), []);
  if (loading) return <SkeletonList rows={3} height={140} />;
  const max = Math.max(1, ...data.series.map((d) => d.success + d.failed));
  const smax = Math.max(1, ...data.bySource.map((s) => s.count));
  return (
    <>
      <div className="page-head"><h1>Analytics</h1><p>Last 14 days.</p></div>
      <div className="card">
        <h2 className="card-title">Requests per day <span className="row"><span className="badge badge-ok">success</span><span className="badge badge-bad">failed</span></span></h2>
        <div className="bars" style={{ height: 160 }} role="img" aria-label="Requests per day">
          {data.series.map((d) => (
            <div className="bar" key={d.date} title={`${d.date}: ${d.success} ok, ${d.failed} failed`}>
              <div style={{ display: 'flex', flexDirection: 'column-reverse', height: '100%', justifyContent: 'flex-start' }}>
                <i style={{ height: `${(d.success / max) * 100}%`, borderRadius: '8px 8px 0 0' }} />
                <i style={{ height: `${(d.failed / max) * 100}%`, background: 'var(--danger)', borderRadius: '8px 8px 0 0' }} />
              </div>
              <span>{d.date.slice(8)}</span>
            </div>))}
        </div>
      </div>
      <div className="two-col">
        <div className="card"><h2 className="card-title">Top sources</h2>
          {!data.bySource.length ? <Empty title="No data yet" /> : <div className="stack">{data.bySource.map((s) => (<div key={s.source}><div className="row spread"><span>{s.source}</span><b>{s.count}</b></div><div className="progress"><i style={{ width: `${(s.count / smax) * 100}%` }} /></div></div>))}</div>}</div>
        <div className="card"><h2 className="card-title">Failure reasons</h2>
          {!data.failures.length ? <Empty title="No failures" /> : <div className="list">{data.failures.map((f) => <div key={f.code} className="list-item"><span className="grow"><b>{f.code}</b></span><span className="badge">{f.count}</span></div>)}</div>}</div>
      </div>
    </>
  );
}

export function AdminLogs() {
  const [f, setF] = useState({ type: '', status: '' });
  const [page, setPage] = useState(1);
  const { data, loading } = useFetch(() => api('/admin/logs', { query: { ...f, page, limit: 25 } }), [f.type, f.status, page]);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  return (
    <>
      <div className="page-head"><h1>Logs</h1><p>Authentication, API, system and security events.</p></div>
      <div className="toolbar">
        <select className="select" aria-label="Type" value={f.type} onChange={set('type')}><option value="">All types</option>{['auth', 'api', 'system', 'security'].map((t) => <option key={t}>{t}</option>)}</select>
        <select className="select" aria-label="Status" value={f.status} onChange={set('status')}><option value="">Any status</option><option>success</option><option>failure</option></select>
      </div>
      <div className="card">
        {loading ? <SkeletonList rows={6} height={40} /> : !data.data.length ? <Empty title="No events" /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>Time</th><th>Type</th><th>Event</th><th>User</th><th>IP</th><th>Status</th></tr></thead>
            <tbody>{data.data.map((l) => (<tr key={l.id}><td>{formatDate(l.timestamp, true)}</td><td><span className="badge">{l.type}</span></td><td>{l.event}</td><td>{l.user?.email || '—'}</td><td>{l.ip || '—'}</td><td><span className={`badge ${l.status === 'success' ? 'badge-ok' : 'badge-bad'}`}>{l.status}</span></td></tr>))}</tbody>
          </table></div>
        )}
      </div>
      <Pager pagination={data?.pagination} onPage={setPage} />
    </>
  );
}

export function AdminReports() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const { data, loading, reload } = useFetch(() => api('/admin/reports', { query: { status } }), [status]);
  const setS = async (r, s) => { try { await api(`/admin/reports/${r.id}`, { method: 'PATCH', body: { status: s } }); reload(); } catch (e) { toast.error(friendlyError(e)); } };
  return (
    <>
      <div className="page-head"><h1>Reports & messages</h1><p>Contact messages and abuse reports.</p></div>
      <div className="toolbar"><select className="select" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option><option>open</option><option>reviewing</option><option>resolved</option></select></div>
      {loading ? <SkeletonList rows={3} height={90} /> : !data.data.length ? <div className="card"><Empty title="Nothing here" /></div> : (
        <div className="list">{data.data.map((r) => (
          <div key={r.id} className="card stack">
            <div className="row spread"><div className="row"><span className="badge">{r.type}</span><b>{r.subject || '(no subject)'}</b></div><select className="select" style={{ width: 140, minHeight: 36 }} aria-label="Status" value={r.status} onChange={(e) => setS(r, e.target.value)}><option>open</option><option>reviewing</option><option>resolved</option></select></div>
            <p>{r.message}</p><small className="muted">{r.name} · {r.email} · {formatDate(r.createdAt, true)}</small>
          </div>))}</div>
      )}
    </>
  );
}
