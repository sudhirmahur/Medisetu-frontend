import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, History as HistoryIcon, RotateCw } from 'lucide-react';
import { api, friendlyError } from '../lib/api';
import { Empty, Modal, Pager, SkeletonList, Thumb, useDebounced, useFetch } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { formatDate, timeAgo } from '../lib/format';

export default function History() {
  const toast = useToast();
  const [f, setF] = useState({ q: '', source: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const q = useDebounced(f.q);
  const sources = useFetch(() => api('/media/supported-sources').then((r) => r.data.sources), []);
  const { data, loading, reload } = useFetch(() => api('/history', { query: { ...f, q, page, limit: 15 } }), [q, f.source, f.from, f.to, page]);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  const items = data?.data || [];
  const filtered = !!(q || f.source || f.from || f.to);

  const remove = async (id) => { try { await api(`/history/${id}`, { method: 'DELETE' }); reload(); } catch (e) { toast.error(friendlyError(e)); } };
  const clear = async () => { try { await api('/history', { method: 'DELETE' }); setConfirm(false); toast.success('History cleared.'); reload(); } catch (e) { toast.error(friendlyError(e)); } };

  return (
    <>
      <div className="page-head"><h1>History</h1><p>Links you recently processed.</p></div>
      <div className="toolbar">
        <div className="search grow-2"><Search size={17} /><input className="input" placeholder="Search history" aria-label="Search history" value={f.q} onChange={set('q')} /></div>
        <select className="select" aria-label="Source" value={f.source} onChange={set('source')}><option value="">All sources</option>{sources.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <input className="input" type="date" aria-label="From date" value={f.from} onChange={set('from')} />
        <input className="input" type="date" aria-label="To date" value={f.to} onChange={set('to')} />
        {items.length > 0 && <button className="btn btn-sm btn-danger" onClick={() => setConfirm(true)}><Trash2 size={15} />Clear all</button>}
      </div>
      {loading ? <SkeletonList rows={6} height={64} /> : !items.length ? (
        <div className="card"><Empty icon={HistoryIcon} title={filtered ? 'No matches' : 'No history found'} text={filtered ? 'Nothing in your history fits these filters.' : 'Processed links appear here. You can turn history off in Settings → Privacy.'} /></div>
      ) : (
        <div className="list">
          {items.map((h) => (
            <div key={h.id} className="list-item">
              <Thumb src={h.media?.thumbnail} category={h.media?.category} />
              <span className="grow"><b>{h.title || h.originalUrl}</b><small>{h.action} · {h.media?.sourceName || h.source} · <span title={formatDate(h.createdAt, true)}>{timeAgo(h.createdAt)}</span></small></span>
              <Link className="icon-btn" aria-label="Inspect again" to={`/media?link=${encodeURIComponent(h.originalUrl)}`}><RotateCw size={17} /></Link>
              <button className="icon-btn" aria-label="Delete entry" onClick={() => remove(h.id)}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}
      <Pager pagination={data?.pagination} onPage={setPage} />
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear all history?">
        <p className="muted">Every entry will be deleted. Your library and downloads stay as they are.</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={() => setConfirm(false)}>Cancel</button><button className="btn btn-primary" onClick={clear}>Clear history</button></div>
      </Modal>
    </>
  );
}
