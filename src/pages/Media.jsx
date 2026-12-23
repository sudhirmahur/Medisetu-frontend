import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Download, Copy, Bookmark, BookmarkCheck, ShieldAlert, Lock, Ban, CheckCircle2, Info, LogIn } from 'lucide-react';
import UrlBox from '../components/UrlBox';
import HeroBg from '../components/HeroBg';
import { Thumb, useFetch } from '../components/ui';
import { api, friendlyError } from '../lib/api';
import { startBrowserDownload } from '../lib/download';
import { formatBytes, formatDuration } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AVAIL = {
  available: { cls: 'badge-ok', icon: CheckCircle2, text: 'Available' },
  restricted: { cls: 'badge-warn', icon: Lock, text: 'Restricted' },
  unavailable: { cls: 'badge-bad', icon: Ban, text: 'Unavailable' },
};

function Preview({ media, user, onFavorite, favorited, onDownload, downloading }) {
  const toast = useToast();
  const A = AVAIL[media.availability] || AVAIL.available;
  const copy = async () => { try { await navigator.clipboard.writeText(media.originalUrl); toast.success('Link copied.'); } catch { toast.error('Could not copy. Select the link and copy it manually.'); } };
  return (
    <motion.div className="card preview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="preview-thumb">
        <Thumb src={media.thumbnail} category={media.category} className="" size={44} />
        {media.duration ? <span className="duration">{formatDuration(media.duration)}</span> : null}
      </div>
      <div className="stack" style={{ alignContent: 'start' }}>
        <div className="row"><span className={`badge ${A.cls}`}><A.icon size={13} />{A.text}</span><span className="badge">{media.sourceName}</span><span className="badge">{media.category}</span></div>
        <h2>{media.title}</h2>
        {media.description && <p className="muted" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{media.description}</p>}
        <div className="meta">
          {media.creator && <div><small>Creator</small><b>{media.creator}</b></div>}
          {media.duration ? <div><small>Duration</small><b>{formatDuration(media.duration)}</b></div> : null}
          {media.mimeType && <div><small>File type</small><b>{media.mimeType}</b></div>}
          {media.sizeBytes ? <div><small>Size</small><b>{formatBytes(media.sizeBytes)}</b></div> : null}
        </div>
        <p className={`alert ${media.canDownload ? 'alert-ok' : media.availability !== 'available' ? 'alert-warn' : ''}`} style={{ display: 'flex', gap: 10 }}>
          {media.canDownload ? <ShieldAlert size={18} style={{ flex: 'none', marginTop: 2 }} /> : <Info size={18} style={{ flex: 'none', marginTop: 2 }} />}<span>{media.permissionReason}</span>
        </p>
        <div className="actions">
          <a className="btn" href={media.originalUrl} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink size={16} />Open original</a>
          {media.canDownload && (user ? (
            <button className="btn btn-primary" onClick={onDownload} disabled={downloading}>{downloading ? <span className="spinner" /> : <Download size={16} />}Save file</button>
          ) : (
            <Link className="btn btn-primary" to="/login" state={{ from: `/media?link=${encodeURIComponent(media.originalUrl)}` }}><LogIn size={16} />Sign in to save</Link>
          ))}
          <button className="btn" onClick={copy}><Copy size={16} />Copy link</button>
          {user && media.id && <button className="btn" onClick={onFavorite} disabled={favorited}>{favorited ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{favorited ? 'Saved' : 'Add to library'}</button>}
        </div>
        {!user && <p className="faint" style={{ fontSize: '.85rem' }}>Create a free account to keep history, save references and download permitted files.</p>}
      </div>
    </motion.div>
  );
}

export default function Media() {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [url, setUrl] = useState(params.get('link') || '');
  const [state, setState] = useState({ busy: false, media: null, error: null });
  const [favorited, setFavorited] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const sources = useFetch(() => api('/media/supported-sources').then((r) => r.data.sources), []);
  const ran = useRef(false);

  const inspect = useCallback(async (u) => {
    setState({ busy: true, media: null, error: null });
    setFavorited(false);
    setParams({ link: u }, { replace: true });
    try {
      const r = await api('/media/inspect', { method: 'POST', body: { url: u } });
      setState({ busy: false, media: r.data.media, error: null });
    } catch (e) { setState({ busy: false, media: null, error: friendlyError(e) }); }
  }, [setParams]);

  // Auto-inspect when arriving with ?url=
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (params.get('link')) inspect(params.get('link'));
  }, []); // eslint-disable-line

  const favorite = async () => {
    try { await api('/favorites', { method: 'POST', body: { mediaId: state.media.id } }); setFavorited(true); toast.success('Saved to your library.'); } catch (e) { toast.error(friendlyError(e)); }
  };
  const download = async () => {
    setDownloading(true);
    try {
      const { data } = await api(`/media/${state.media.id}/download`, { method: 'POST' });
      startBrowserDownload(data.download.id, data.ticket);
      toast.success('Download started. Track it on the Downloads page.');
    } catch (e) { toast.error(friendlyError(e)); } finally { setDownloading(false); }
  };

  return (
    <>
      {!user && <div style={{ position: 'relative', height: 0 }}><HeroBg beams={false} /></div>}
      <div className={user ? '' : 'container page-top'} style={user ? undefined : { paddingBottom: 60, position: 'relative' }}>
        <div className="page-head" style={{ marginBottom: 16 }}><h1>Inspect a link</h1><p>Paste a link to preview what it is and what you can do with it.</p></div>
        <div className="media-input"><UrlBox value={url} onChange={setUrl} onSubmit={inspect} busy={state.busy} /></div>

        <div style={{ marginTop: 20 }}>
          {state.busy && <div className="card preview" aria-busy="true"><div className="skeleton" style={{ aspectRatio: '16/9' }} /><div className="stack"><div className="skeleton" style={{ height: 24, width: '40%' }} /><div className="skeleton" style={{ height: 36 }} /><div className="skeleton" style={{ height: 90 }} /></div></div>}
          <AnimatePresence>{state.error && <motion.p className="alert alert-error" role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{state.error}</motion.p>}</AnimatePresence>
          {state.media && <Preview media={state.media} user={user} favorited={favorited} onFavorite={favorite} onDownload={download} downloading={downloading} />}
        </div>

        {!state.media && !state.busy && (
          <div className="card" style={{ marginTop: 20 }}>
            <h2 className="card-title">Supported sources</h2>
            <div className="source-grid">
              {sources.data?.map((s) => (
                <div key={s.id} className="source-item" style={s.enabled ? undefined : { opacity: 0.5 }}>
                  <span>{s.name}</span><span className="badge">{!s.enabled ? 'Off' : s.canDownloadFiles ? 'Files' : 'Preview'}</span>
                </div>
              ))}
            </div>
            <p className="faint" style={{ marginTop: 14, fontSize: '.88rem' }}>“Preview” sources show public information only. “Files” sources can be saved when the link points to a publicly served audio, video, image or PDF file.</p>
          </div>
        )}
      </div>
    </>
  );
}
