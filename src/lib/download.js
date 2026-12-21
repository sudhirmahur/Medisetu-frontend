import { api, downloadFileUrl } from './api';

/** Starts a normal browser download (Content-Disposition: attachment) via a hidden iframe,
 *  so a failure never navigates the user away from the app. */
export function startBrowserDownload(id, ticket) {
  const frame = document.createElement('iframe');
  frame.style.display = 'none';
  frame.src = downloadFileUrl(id, ticket);
  document.body.appendChild(frame);
  setTimeout(() => frame.remove(), 60_000);
}

export async function downloadById(id, { inline = false } = {}) {
  const { data } = await api(`/downloads/${id}/ticket`, { method: 'POST', query: inline ? { inline: '1' } : undefined });
  if (inline) window.open(downloadFileUrl(id, data.ticket), '_blank', 'noopener');
  else startBrowserDownload(id, data.ticket);
}
