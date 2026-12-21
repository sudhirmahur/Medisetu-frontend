import { useState } from 'react';
import { ClipboardPaste, X, Search } from 'lucide-react';
import { looksLikeUrl } from '../lib/format';

/** URL input with paste, clear and client-side validation. */
export default function UrlBox({ value, onChange, onSubmit, busy, label = 'Inspect link', placeholder = 'Paste a media link…' }) {
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!value.trim()) return setError('Paste a link to get started.');
    if (!looksLikeUrl(value)) return setError('That does not look like a valid link. Example: https://vimeo.com/76979871');
    setError('');
    return onSubmit(value.trim());
  };
  const paste = async () => {
    try { onChange((await navigator.clipboard.readText()).trim()); setError(''); }
    catch { setError('Clipboard access was blocked. Paste with Ctrl+V instead.'); }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="url-box">
        <input type="url" inputMode="url" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Media link" aria-invalid={!!error}
          placeholder={placeholder} value={value} onChange={(e) => { onChange(e.target.value); setError(''); }} />
        {value ? (
          <button type="button" className="icon-btn" aria-label="Clear" onClick={() => { onChange(''); setError(''); }}><X size={18} /></button>
        ) : (
          <button type="button" className="icon-btn" aria-label="Paste from clipboard" onClick={paste}><ClipboardPaste size={18} /></button>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? <span className="spinner" /> : <Search size={17} />}<span>{label}</span>
        </button>
      </div>
      {error && <p className="url-err" role="alert">{error}</p>}
    </form>
  );
}
