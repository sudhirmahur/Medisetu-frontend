import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, LifeBuoy } from 'lucide-react';
import HeroBg from '../components/HeroBg';
import { CtaBlock, FaqList, FeatureBento, Pricing as PricingPlans, Steps } from '../components/sections';
import { api, friendlyError } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Head = ({ pill, title, text }) => (
  <section className="hero" style={{ padding: '140px 0 40px' }}>
    <HeroBg beams={false} />
    <div className="container section-head" style={{ margin: '0 auto' }}>
      <span className="pill">{pill}</span><h1 style={{ fontSize: 'clamp(2.2rem,6vw,3.8rem)', margin: 0 }}>{title}</h1>{text && <p>{text}</p>}
    </div>
  </section>
);

export const Features = () => (
  <>
    <Head pill="Features" title="Everything in one calm workspace" text="Preview, organize and manage media without leaving the browser." />
    <section className="section" style={{ paddingTop: 0 }}><div className="container"><FeatureBento /><div style={{ marginTop: 48 }}><CtaBlock /></div></div></section>
  </>
);

export const PricingPage = () => (
  <>
    <Head pill="Pricing Plans" title="Simple & Affordable Plans" text="Choose the plan that fits your needs." />
    <section className="section" style={{ paddingTop: 0 }}><div className="container"><PricingPlans /><p className="faint" style={{ textAlign: 'center', marginTop: 24, fontSize: '.85rem' }}>Plans are shown for preview. Checkout is not connected yet.</p></div></section>
  </>
);

export const HowItWorks = () => (
  <>
    <Head pill="How it works" title="Five steps, start to finish" text="Every step stays inside what the source allows." />
    <section className="section" style={{ paddingTop: 0 }}><div className="container"><Steps /><div style={{ marginTop: 48 }}><CtaBlock /></div></div></section>
  </>
);

export const About = () => (
  <>
    <Head pill="About" title="Media management with consent built in" />
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container prose">
        <p>Medisetu helps people keep track of the media they find online: what it is, where it came from and what they are allowed to do with it.</p>
        <h2>Our mission</h2>
        <p>Make media organization simple, fast and respectful of creators. We show previews from public data, link back to originals, and only offer a file when it is openly served and permitted.</p>
        <h2>What Medisetu will not do</h2>
        <p>It does not bypass DRM, private content, login requirements or platform download restrictions, and it never invents download links or quality options.</p>
        <h2>The platform</h2>
        <p>A React front end, a Node.js and Express API, and MongoDB for storage. Outbound requests pass through strict network protections that block private and internal addresses.</p>
        <p><Link to="/register" className="btn btn-primary">Get started</Link></p>
      </div>
    </section>
  </>
);

export const Faq = () => (
  <>
    <Head pill="FAQ" title="Frequently asked questions" />
    <section className="section" style={{ paddingTop: 0 }}><div className="container"><FaqList /></div></section>
  </>
);

export function Contact() {
  const { user } = useAuth();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
  const [state, setState] = useState({ busy: false, ok: false, error: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, ok: false, error: '' });
    try {
      await api('/reports', { method: 'POST', body: { type: 'contact', ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) } });
      setState({ busy: false, ok: true, error: '' });
      setF({ ...f, subject: '', message: '' });
    } catch (err) { setState({ busy: false, ok: false, error: friendlyError(err) }); }
  };
  return (
    <>
      <Head pill="Contact" title="Talk to us" text="Questions, feedback or a takedown request. We read everything." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container two-col" style={{ maxWidth: 900 }}>
          <div className="stack" style={{ alignContent: 'start' }}>
            <div className="card"><span className="ico"><LifeBuoy size={22} /></span><h3 style={{ margin: '12px 0 6px' }}>Support</h3><p className="muted">Download not working? Include the link and what you saw. Check the <Link to="/faq" className="link-btn">FAQ</Link> first.</p></div>
            <div className="card"><span className="ico"><Mail size={22} /></span><h3 style={{ margin: '12px 0 6px' }}>Reply time</h3><p className="muted">Usually within two working days.</p></div>
          </div>
          <form className="card form" onSubmit={submit}>
            <div className="field"><label htmlFor="c-name">Name</label><input id="c-name" className="input" value={f.name} onChange={set('name')} maxLength={80} /></div>
            <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" required className="input" value={f.email} onChange={set('email')} /></div>
            <div className="field"><label htmlFor="c-sub">Subject</label><input id="c-sub" className="input" value={f.subject} onChange={set('subject')} maxLength={150} /></div>
            <div className="field"><label htmlFor="c-msg">Message</label><textarea id="c-msg" required minLength={10} className="textarea" value={f.message} onChange={set('message')} /></div>
            {state.error && <p className="alert alert-error" role="alert">{state.error}</p>}
            {state.ok && <p className="alert alert-ok" role="status">Thanks — your message was sent.</p>}
            <button className="btn btn-primary" disabled={state.busy}>{state.busy ? <span className="spinner" /> : 'Send message'}</button>
          </form>
        </div>
      </section>
    </>
  );
}
