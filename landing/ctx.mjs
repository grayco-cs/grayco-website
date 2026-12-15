// Everything a landing page needs besides its own words, from index.html (DEFAULT_CONTENT, SITE_URL) — shared by
// build-pages.mjs (every deploy) and netlify/functions/site-pages.mjs (the CRM's preview).
import { SERVICES, TOWNS, EMERGENCY_PHONE } from './pages.mjs';
import { applyEdits, shownWork } from './edits.mjs';
import { SEED_WORK, WORK_CATS } from './work.mjs';
export function contentOf(html) {
  const dcAt = html.indexOf('const DEFAULT_CONTENT = ') + 'const DEFAULT_CONTENT = '.length;
  let depth = 0, i = dcAt, inStr = false, q = '';
  for (; i < html.length; i++) { const c = html[i];
    if (inStr) { if (c === '\\') { i++; continue; } if (c === q) inStr = false; continue; }
    if (c === '"') { inStr = true; q = c; continue; }
    if (c === '{') depth++; else if (c === '}' && --depth === 0) break; }
  return JSON.parse(html.slice(dcAt, i + 1));
}
export function buildCtx(html, edits) {
  const SITE_URL = html.match(/const SITE_URL = '([^']+)'/)[1];
  const CONTENT = contentOf(html);
  const byTitle = {}; (CONTENT.projects || []).forEach(p => { byTitle[p.title] = p; });
  const projectsFor = titles => (titles || []).map(t => {
    const p = byTitle[t]; if (!p) throw new Error('landing/pages.mjs names a project that is not in DEFAULT_CONTENT: ' + t);
    return { title: p.title, cat: p.cat, sqft: p.sqft, desc: p.desc.length > 260 ? p.desc.slice(0, p.desc.lastIndexOf(' ', 250)) + '…' : p.desc, photo: (p.photos || [])[0] || '' };
  }).filter(p => p.photo);
  const all = applyEdits(SERVICES.map(x => Object.assign({ kind: 'service' }, x)), edits)
    .concat(applyEdits(TOWNS.map(x => Object.assign({ kind: 'town', serviceType: 'General contractor' }, x)), edits));
  const ctx = { site: SITE_URL, phone: CONTENT.contact.phone, phoneHref: '+1' + CONTENT.contact.phone.replace(/\D/g, ''), address: CONTENT.contact.address, all, projectsFor,
    work: shownWork(SEED_WORK, edits, WORK_CATS), ePhone: EMERGENCY_PHONE, eHref: '+1' + EMERGENCY_PHONE.replace(/\D/g, '') };
  return { SITE_URL, CONTENT, all, ctx };
}
