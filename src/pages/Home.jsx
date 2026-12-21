import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Play, Link2, ShieldCheck, Cloud, ExternalLink, Download, LogIn, Layers, Info, Star, Sparkles } from 'lucide-react';
import HeroBg from '../components/HeroBg';
import UrlBox from '../components/UrlBox';
import { Thumb } from '../components/ui';
import { CtaBlock, FaqList, FeatureFour, PlatformRow, Pricing, Steps3 } from '../components/sections';
import { api, friendlyError } from '../lib/api';
import { startBrowserDownload } from '../lib/download';
import { formatBytes, formatDuration } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function PreviewCard({ state, user, onSave, saving }) {
  const m = state.media;
  return (
    <div className="card glass preview-card" aria-live="polite">
      <div className="row spread"><span className="row" style={{ fontWeight: 600 }}><Play size={16} fill="currentColor" />Preview Your Link</span>{m && <span className="badge">{m.sourceName}</span>}</div>
      {state.busy ? (
        <div className="pc-body"><div className="skeleton" style={{ aspectRatio: '16/10' }} /><div className="stack"><div className="skeleton" style={{ height: 22 }} /><div className="skeleton" style={{ height: 60 }} /></div></div>
      ) : m ? (
        <>
          <div className="pc-body">
            <div className="preview-thumb">
              <Thumb src={m.thumbnail} category={m.category} className="" size={36} />
              {m.duration ? <span className="duration">{formatDuration(m.duration)}</span> : null}
            </div>
            <div className="stack" style={{ alignContent: 'start', minWidth: 0 }}>
              <h3 className="pc-title">{m.title}</h3>
              <small className="muted">{[m.creator, m.mimeType, m.sizeBytes ? formatBytes(m.sizeBytes) : null].filter(Boolean).join(' · ')}</small>
              <div className="chips"><span className="chip">{m.category}</span><span className={`chip ${m.availability === 'available' ? 'on' : ''}`}>{m.availability}</span><span className={`chip ${m.canDownload ? 'on' : ''}`}>{m.canDownload ? 'Can save' : 'Preview only'}</span></div>
            </div>
          </div>
          <p className="pc-note"><Info size={14} />{m.permissionReason}</p>
          <div className="row">
            {m.canDownload && (user
              ? <button className="btn btn-primary" style={{ flex: 1 }} onClick={onSave} disabled={saving}>{saving ? <span className="spinner" /> : <Download size={16} />}Save file</button>
              : <Link className="btn btn-primary" style={{ flex: 1 }} to="/login"><LogIn size={16} />Sign in to save</Link>)}
            <a className={`btn ${m.canDownload ? '' : 'btn-primary'}`} style={{ flex: 1 }} href={m.originalUrl} target="_blank" rel="noopener noreferrer nofollow"><ExternalLink size={16} />Open original</a>
          </div>
        </>
      ) : (
        <>
          <div className="pc-body">
            <div className="preview-thumb sample"><Play size={34} fill="currentColor" /></div>
            <div className="stack" style={{ alignContent: 'start' }}>
              <h3 className="pc-title">Your link preview appears here</h3>
              <small className="muted">Title, creator, type and size</small>
              <div className="chips"><span className="chip">Source</span><span className="chip">Type</span><span className="chip">Size</span></div>
            </div>
          </div>
          <div className="btn btn-block disabled-look"><Download size={16} />Paste a link to begin</div>
        </>
      )}
      {state.error && <p className="alert alert-error" role="alert">{state.error}</p>}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const [url, setUrl] = useState('');
  const [state, setState] = useState({ busy: false, media: null, error: '' });
  const [saving, setSaving] = useState(false);

  const inspect = async (u) => {
    setState({ busy: true, media: null, error: '' });
    try { setState({ busy: false, media: (await api('/media/inspect', { method: 'POST', body: { url: u } })).data.media, error: '' }); }
    catch (e) { setState({ busy: false, media: null, error: friendlyError(e) }); }
  };
  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api(`/media/${state.media.id}/download`, { method: 'POST' });
      startBrowserDownload(data.download.id, data.ticket);
      toast.success('Download started. Track it on the Downloads page.');
    } catch (e) { toast.error(friendlyError(e)); } finally { setSaving(false); }
  };

  return (
    <>
      <section className="hero">
        <HeroBg />
        <div className="container hero-grid">
          <div className="hero-left">
            <motion.span className="pill" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}><Zap size={14} />Fast • Secure • Permission-based</motion.span>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}>Plan and navigate<br />from idea to <span className="soft">download.</span></motion.h1>
            <motion.p className="hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
              Paste a link from a supported source, preview it, and save it wherever the source allows. Everything stays organized in one library.
            </motion.p>
            <motion.div className="hero-input" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
              <UrlBox value={url} onChange={setUrl} onSubmit={inspect} busy={state.busy} label="Inspect" placeholder="Paste your link here…" />
              <Link to="/how-it-works" className="demo-link"><Play size={13} fill="currentColor" />See how it works</Link>
            </motion.div>
            <div className="plat-block"><small className="muted">Supported platforms</small><PlatformRow /></div>
            <div className="strip">
              {[[Zap, 'Fast Previews'], [Layers, 'Original Quality'], [ShieldCheck, '100% Secure & Private'], [Cloud, 'Save to Your Device']].map(([I, t]) => (<div key={t}><I size={20} strokeWidth={1.6} /><span>{t}</span></div>))}
            </div>
            <div className="stats">
              <div><b>15+</b><span>Sources</span></div><div><b>0</b><span>Tracking</span></div><div><b>100%</b><span>Permission-based</span></div>
            </div>
          </div>

          <div className="hero-right">
            <PreviewCard state={state} user={user} onSave={save} saving={saving} />
            <div className="card glass feat-card">
              <span className="row" style={{ fontWeight: 600 }}><Star size={15} fill="currentColor" />Powerful Features</span>
              <h2>More than just a downloader.</h2>
              <p className="muted">A complete media management platform.</p>
              <ul className="checks">{['Preview links from many platforms', 'Manage your download history', 'Create your media library', 'Enjoy a seamless experience'].map((t) => <li key={t}><span /> {t}</li>)}</ul>
              <div className="orbit" aria-hidden="true"><span className="orbit-ring" /><span className="orbit-box"><Play size={26} fill="currentColor" /></span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="container">
          <div className="section-head"><span className="pill"><Sparkles size={13} />How It Works</span><h2>Get started in 3 easy steps</h2><p>Simple. Fast. Hassle-free.</p></div>
          <Steps3 />
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="container">
          <div className="section-head"><span className="pill">Pricing Plans</span><h2>Simple &amp; Affordable Plans</h2><p>Choose the plan that fits your needs.</p></div>
          <Pricing />
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="section-head"><span className="pill"><Sparkles size={13} />Features</span><h2>Everything you need, in one place</h2><p>Powerful features for a smooth experience.</p></div>
          <FeatureFour />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><span className="pill">FAQ</span><h2>Questions, answered</h2></div>
          <FaqList />
          <p className="muted" style={{ textAlign: 'center', marginTop: 18 }}>Still unsure? <Link to="/contact" className="link-btn">Contact us</Link></p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}><div className="container"><CtaBlock /></div></section>
    </>
  );
}
