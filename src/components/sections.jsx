import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Eye, FileSearch, Download, Library, History, Smartphone, ShieldCheck, ChevronDown, Link2, CheckCircle2, ListChecks, Sparkles, Zap, Check, ArrowRight, Crown, Star, Youtube, Instagram, Facebook } from 'lucide-react';

export const FEATURES = [
  { icon: Eye, title: 'Media preview', text: 'See the thumbnail, title, creator and duration before you do anything else.', cls: 'wide' },
  { icon: FileSearch, title: 'Metadata extraction', text: 'Public page and oEmbed details, pulled safely through a protected server.', cls: '' },
  { icon: Download, title: 'Download management', text: 'Save permitted files straight to your device. Track, retry and clear every download.', cls: '' },
  { icon: Library, title: 'Media library', text: 'Keep references in collections. Search, sort and filter by date, source or type.', cls: 'wide' },
  { icon: History, title: 'History', text: 'Every link you checked, searchable, with one-click delete and clear.', cls: '' },
  { icon: Smartphone, title: 'Built for every screen', text: 'Sidebar on desktop, bottom tabs on your phone, large touch targets throughout.', cls: '' },
];

export function FeatureBento() {
  return (
    <div className="bento">
      {FEATURES.map(({ icon: I, title, text, cls }) => (
        <div key={title} className={`card ${cls}`}>
          <span className="ico"><I size={22} /></span>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

const STEPS = [
  ['Enter a supported URL', 'Paste a link from a supported source, or a direct file link.'],
  ['Validate the URL', 'We check the format, the source, and block anything internal or unsafe.'],
  ['Retrieve permitted metadata', 'Only public information is read: title, thumbnail, creator, type.'],
  ['See available actions', 'Open the original, save the reference, or download when it is allowed.'],
  ['Save an authorized file', 'Permitted files download straight to your device through your browser.'],
];
export function Steps() {
  return (
    <ol className="steps" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {STEPS.map(([t, p], i) => (
        <li key={t} className="step"><span className="step-n">{i + 1}</span><div><h3>{t}</h3><p>{p}</p></div></li>
      ))}
    </ol>
  );
}

export const FAQS = [
  ['Which sources are supported?', 'YouTube, Vimeo, SoundCloud, Dailymotion, Spotify, TikTok and X give you a preview from their public data. Internet Archive, Wikimedia Commons, Pexels, Pixabay and Unsplash links, plus any direct audio, video, image or PDF link, can also be saved. The full list is on the Media page.'],
  ['Why can\'t I download videos from YouTube or Instagram?', 'Those platforms do not allow third-party downloads, and Medisetu does not bypass that. It shows previews and links you to the original, never touching DRM, private content or login walls. If a platform offers its own download option to your account, use that. Files that are openly served (open-licence libraries and direct file links) can be saved.'],
  ['Which file types can I save?', 'Publicly served audio, video, image and PDF files, up to the size limit set by the server.'],
  ['Is my data private?', 'Your history and library are visible only to you. You can turn history off, set a retention period, and delete your account and all data in Settings.'],
  ['Why did my download fail?', 'Usually the file link expired, the file was removed, or the host now requires a login. Open the Downloads page to see the reason and retry when the file is available again.'],
  ['Why can\'t I use a link to a private or local address?', 'For safety Medisetu only contacts public websites. Addresses on private networks or localhost are always blocked.'],
];

export function FaqList({ items = FAQS }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map(([q, a], i) => (
        <div key={q} className="faq-item">
          <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            {q}<motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown size={18} /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <p className="faq-a">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export const SOURCE_NAMES = ['YouTube', 'Vimeo', 'SoundCloud', 'Dailymotion', 'Spotify', 'Internet Archive', 'Wikimedia Commons', 'Pexels', 'Pixabay', 'Unsplash', 'Direct files'];

export function SourceChips() {
  return <div className="sources">{SOURCE_NAMES.map((s) => <span key={s} className="source-chip">{s}</span>)}</div>;
}

export function CtaBlock() {
  return (
    <div className="cta">
      <span className="pill"><Sparkles size={14} />Free to start</span>
      <h2>Bring your links, previews and files into one place.</h2>
      <p className="muted">Create an account to keep history, build collections and manage downloads.</p>
      <Link to="/register" className="btn btn-primary btn-lg">Create free account</Link>
    </div>
  );
}

export { ShieldCheck, Link2, CheckCircle2, ListChecks };


export const XIcon = ({ size = 18 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2H21.5l-7.19 8.22L22.8 22h-6.62l-5.18-6.77L5.06 22H1.8l7.7-8.8L1.4 2h6.79l4.68 6.19L18.24 2zm-1.16 18h1.83L7.07 3.9H5.1L17.08 20z" /></svg>);
export const TikTokIcon = ({ size = 18 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.2v13.3a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .8.1V9.2a6.1 6.1 0 1 0 5.3 6V8.6a7.4 7.4 0 0 0 4.3 1.4V6.8A4.3 4.3 0 0 1 16.6 2z" /></svg>);

export function PlatformRow() {
  const items = [[Youtube, 'YouTube'], [Instagram, 'Instagram'], [Facebook, 'Facebook'], [XIcon, 'X'], [TikTokIcon, 'TikTok']];
  return (
    <div className="platforms" aria-label="Supported platforms">
      {items.map(([I, n]) => <span key={n} className="plat" title={n}><I size={18} /><span className="sr-only">{n}</span></span>)}
      <Link to="/media" className="plat plat-more">+ More</Link>
    </div>
  );
}

const STEPS3 = [[Link2, 'Paste Link', 'Copy the link from a supported source and paste it in.'], [Eye, 'Review options', 'See what the link is and what you are allowed to do with it.'], [Check, 'Save & enjoy', 'Permitted files go straight to your device. Everything else stays organized.']];
export function Steps3() {
  return (
    <div className="steps3">
      {STEPS3.map(([I, t, p], i) => (
        <div key={t} className="step3">
          <div className="orb-ico"><span className="num">{i + 1}</span><I size={32} /></div>
          <h3>{t}</h3><p>{p}</p>
          {i < 2 && <ArrowRight className="step-arrow" size={22} aria-hidden="true" />}
        </div>
      ))}
    </div>
  );
}

const FOUR = [[Zap, 'Fast Previews', 'See title, thumbnail and details in seconds.'], [Star, 'Original Quality', 'Files are saved exactly as the source serves them.'], [ShieldCheck, '100% Secure & Private', 'No tracking, no sharing. Unsafe addresses are always blocked.'], [Library, 'Media Library', 'Manage your saved links and downloads in one place.']];
export function FeatureFour() {
  return (
    <div className="four">
      {FOUR.map(([I, t, p]) => (<div key={t} className="card glass"><I size={34} strokeWidth={1.5} /><h3>{t}</h3><p>{p}</p></div>))}
    </div>
  );
}

export function Pricing() {
  const plans = [
    { name: '1 Day Trial', price: '9', items: ['Full access for 1 day', 'Original-quality saves', 'Standard speed'], cta: 'Start 1 Day Trial', plan: 'trial' },
    { name: '30 Days', price: '99', items: ['Full access for 30 days', 'Original-quality saves', 'Fast & stable speed'], cta: 'Get 30 Days Plan', plan: 'monthly', best: true },
  ];
  return (
    <div className="plans">
      {plans.map((p) => (
        <div key={p.name} className={`card plan ${p.best ? 'best' : ''}`}>
          {p.best && <span className="best-tag"><Star size={12} fill="currentColor" />Best Value</span>}
          {p.best && <Crown className="crown" size={46} strokeWidth={1.2} aria-hidden="true" />}
          <h3>{p.name}</h3>
          <div className="price"><sup>₹</sup>{p.price}</div>
          <ul>{p.items.map((i) => <li key={i}><Check size={15} />{i}</li>)}</ul>
          <Link to={`/register?plan=${p.plan}`} className={`btn btn-block ${p.best ? 'btn-primary' : ''}`}>{p.cta}</Link>
        </div>
      ))}
    </div>
  );
}
