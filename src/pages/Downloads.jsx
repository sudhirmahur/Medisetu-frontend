import { useEffect, useState } from 'react';
import { RotateCw, Trash2, ExternalLink, Download, FileDown, AlertTriangle } from 'lucide-react';
import { api, friendlyError } from '../lib/api';
import { downloadById, startBrowserDownload } from '../lib/download';
import { Empty, Modal, Pager, SkeletonList, Thumb, useFetch } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../lib/format';

const STATUS = { ready: ['', 'Ready'], downloading: ['badge-accent', 'Downloading'], completed: ['badge-ok', 'Completed'], failed: ['badge-bad', 'Failed'] };

export default function Downloads() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const { data, loading, reload } = useFetch(() => api('/downloads', { query: { status, page, limit: 10 } }), [status, page]);

  // Refresh shortly after a download starts so status changes show up.
  const refreshSoon = () => { setTimeout(reload, 2500); setTimeout(reload, 8000); };
  useEffect(() => { if (data?.data.some((d) => d.status === 'downloading')) { const t = setTimeout(reload, 4000); return () => clearTimeout(t); } return undefined; }, [data]); // eslint-disable-line

  const run = async (fn, ok) => { try { await fn(); if (ok) toast.success(ok); } catch (e) { toast.error(friendlyError(e)); } };
  const again = (d) => run(async () => { await downloadById(d.id); refreshSoon(); }, 'Download started.');
  const open = (d) => run(() => downloadById(d.id, { inline: true }));
  const retry = (d) => run(async () => { const r = await api(`/downloads/${d.id}/retry`, { method: 'POST' }); startBrowserDownload(d.id, r.data.ticket); refreshSoon(); }, 'Trying again…');
  const remove = (d) => run(async () => { await api(`/downloads/${d.id}`, { method: 'DELETE' }); reload(); }, 'Removed.');
  const clear = () => run(async () => { await api('/downloads', { method: 'DELETE' }); setConfirm(false); reload(); }, 'Download history cleared.');

  const list = data?.data || [];
  return (
    <>
      <div className="page-head"><h1>Downloads</h1><p>Files you saved from permitted sources.</p></div>
      <div className="toolbar">
        <div className="tabs" role="tablist">
          {[['', 'All'], ['completed', 'Completed'], ['failed', 'Failed'], ['downloading', 'In progress']].map(([v, l]) => (
            <button key={v} role="tab" aria-selected={status === v} className={`tab ${status === v ? 'active' : ''}`} onClick={() => { setStatus(v); setPage(1); }}>{l}</button>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        {list.length > 0 && <button className="btn btn-sm btn-danger" onClick={() => setConfirm(true)}><Trash2 size={15} />Clear history</button>}
      </div>

      {loading ? <SkeletonList rows={4} height={92} /> : !list.length ? (
        <div className="card"><Empty icon={FileDown} title="No downloads here" text="When you save a permitted file from the Media page it will be listed with its status." /></div>
      ) : (
        <div className="list">
          {list.map((d) => {
            const [cls, label] = STATUS[d.status] || ['', d.status];
            return (
              <div key={d.id} className="card dl-row">
                <div className="top">
                  <Thumb src={d.media?.thumbnail} size={20} />
                  <div className="grow" style={{ minWidth: 0, flex: 1 }}>
                    <b style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.fileName}</b>
                    <small className="muted">{d.fileType || 'file'} · {formatBytes(d.sizeBytes)} · {formatDate(d.createdAt, true)}</small>
                  </div>
                  <span className={`badge ${cls}`}>{label}</span>
                </div>
                {d.status === 'failed' && d.errorMessage && <p className="alert alert-error row"><AlertTriangle size={16} />{d.errorMessage}</p>}
                <div className="row">
                  {d.media?.originalUrl && <a className="btn btn-sm" href={d.media.originalUrl} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink size={14} />Source</a>}
                  {d.status === 'completed' && <><button className="btn btn-sm" onClick={() => open(d)}>Open file</button><button className="btn btn-sm" onClick={() => again(d)}><Download size={14} />Save again</button></>}
                  {d.status === 'ready' && <button className="btn btn-sm btn-primary" onClick={() => again(d)}><Download size={14} />Save</button>}
                  {d.status === 'failed' && <button className="btn btn-sm btn-primary" onClick={() => retry(d)}><RotateCw size={14} />Retry</button>}
                  <span style={{ flex: 1 }} />
                  <button className="icon-btn" aria-label={`Remove ${d.fileName}`} onClick={() => remove(d)}><Trash2 size={17} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Pager pagination={data?.pagination} onPage={setPage} />
      <p className="faint" style={{ fontSize: '.85rem' }}>Files are saved by your browser to its normal downloads folder. Websites cannot choose where files are stored.</p>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear download history?">
        <p className="muted">This removes the list of downloads. Files already saved on your device are not touched.</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={() => setConfirm(false)}>Cancel</button><button className="btn btn-primary" onClick={clear}>Clear history</button></div>
      </Modal>
    </>
  );
}
