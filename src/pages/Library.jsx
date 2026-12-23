import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Search, Trash2, ExternalLink, Bookmark } from 'lucide-react';
import { api, friendlyError } from '../lib/api';
import { Empty, Pager, SkeletonList, Thumb, useDebounced, useFetch } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatDuration } from '../lib/format';

export default function Library() {
  const { user } = useAuth();
  const toast = useToast();
  const [view, setView] = useState(user.preferences?.defaultView || 'grid');
  const [f, setF] = useState({ q: '', category: '', folder: '', sort: 'newest', from: '', to: '' });
  const [page, setPage] = useState(1);
  const q = useDebounced(f.q);
  const { data, loading, reload } = useFetch(() => api('/favorites', { query: { ...f, q, page, limit: 24 } }), [q, f.category, f.folder, f.sort, f.from, f.to, page]);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };

  const remove = async (id) => { try { await api(`/favorites/${id}`, { method: 'DELETE' }); toast.success('Removed from your library.'); reload(); } catch (e) { toast.error(friendlyError(e)); } };
  const move = async (item) => {
    const folder = window.prompt('Move to collection (type a new name to create one):', item.folder);
    if (!folder || folder === item.folder) return;
    try { await api(`/favorites/${item.id}`, { method: 'PATCH', body: { folder: folder.trim() } }); reload(); } catch (e) { toast.error(friendlyError(e)); }
  };
  const items = data?.data || [];
  const filtered = !!(q || f.category || f.folder || f.from || f.to);

  return (
    <>
      <div className="page-head"><h1>Library</h1><p>Saved media references, organized in collections.</p></div>
      <div className="toolbar">
        <div className="search grow-2"><Search size={17} /><input className="input" placeholder="Search saved media" aria-label="Search saved media" value={f.q} onChange={set('q')} /></div>
        <select className="select" aria-label="Category" value={f.category} onChange={set('category')}>
          <option value="">All types</option>{['video', 'audio', 'image', 'document', 'other'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="select" aria-label="Collection" value={f.folder} onChange={set('folder')}>
          <option value="">All collections</option>{data?.folders?.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="select" aria-label="Sort" value={f.sort} onChange={set('sort')}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="title">Title A–Z</option></select>
        <input className="input" type="date" aria-label="From date" value={f.from} onChange={set('from')} />
        <input className="input" type="date" aria-label="To date" value={f.to} onChange={set('to')} />
        <div className="view-toggle">
          <button className={view === 'grid' ? 'on' : ''} aria-label="Grid view" onClick={() => setView('grid')}><LayoutGrid size={17} /></button>
          <button className={view === 'list' ? 'on' : ''} aria-label="List view" onClick={() => setView('list')}><List size={17} /></button>
        </div>
      </div>

      {loading ? <SkeletonList rows={4} height={view === 'grid' ? 120 : 64} /> : !items.length ? (
        <div className="card">filtered
          ? <Empty icon={Search} title="No matches" text="Nothing in your library fits these filters." action={<button className="btn btn-sm" onClick={() => { setF({ q: '', category: '', folder: '', sort: 'newest', from: '', to: '' }); setPage(1); }}>Clear filters</button>} />
          : <Empty icon={Bookmark} title="Nothing saved yet" text="Use “Add to library” on any inspected link to keep it here." action={<Link to="/media" className="btn btn-primary btn-sm">Inspect a link</Link>} /></div>
      ) : view === 'grid' ? (
        <div className="grid-cards">
          {items.map((it) => (
            <article key={it.id} className="card media-card">
              <div className="preview-thumb"><Thumb src={it.media?.thumbnail} category={it.category} className="" size={36} />{it.media?.duration ? <span className="duration">{formatDuration(it.media.duration)}</span> : null}</div>
              <div className="media-card-body">
                <h3>{it.title}</h3>
                <div className="row"><span className="badge">{it.media?.sourceName}</span><button className="badge link-btn" onClick={() => move(it)} title="Change collection">{it.folder}</button></div>
                <div className="row">
                  <small className="faint">{formatDate(it.createdAt)}</small><span style={{ flex: 1 }} />
                  {it.media?.originalUrl && <a className="icon-btn" aria-label="Open original" href={it.media.originalUrl} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink size={17} /></a>}
                  <button className="icon-btn" aria-label={`Remove ${it.title}`} onClick={() => remove(it.id)}><Trash2 size={17} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="list">
          {items.map((it) => (
            <div key={it.id} className="list-item">
              <Thumb src={it.media?.thumbnail} category={it.category} />
              <span className="grow"><b>{it.title}</b><small>{it.media?.sourceName} · {it.folder} · {formatDate(it.createdAt)}</small></span>
              <button className="btn btn-sm" onClick={() => move(it)}>Move</button>
              {it.media?.originalUrl && <a className="icon-btn" aria-label="Open original" href={it.media.originalUrl} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink size={17} /></a>}
              <button className="icon-btn" aria-label={`Remove ${it.title}`} onClick={() => remove(it.id)}><Trash2 size={17} /></button>
            </div>
          ))}
        </div>
      )}
      <Pager pagination={data?.pagination} onPage={setPage} />
    </>
  );
}
