// Page edits made in the GrayCo CRM (📣 Marketing → 🌐 Website). The CRM never changes code: it saves the words of a page
// (the fields below) in the website's own store (netlify/functions/site-pages.mjs), and every deploy lays the PUSHED
// words over landing/pages.mjs (build-pages.mjs → applyEdits). Only these fields, only text, only known pages.
export const FIELDS = {
  title: { max: 70 }, desc: { max: 170 }, kicker: { max: 90 }, h1: { max: 110 }, intro: { max: 900 },
  bullets: { pairs: true, max: 10, a: 70, b: 260 }, steps: { pairs: true, max: 6, a: 50, b: 200 }, faqs: { pairs: true, max: 12, a: 160, b: 700 }
};
export const HOME_FIELDS = { kicker: 120, h1: 40, highlight: 40, h2: 40, desc: 400, prompt: 60 };
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

/* one page's edit → only allowed fields, trimmed; empty text means "use the default" (dropped) */
export function cleanPage(f) {
  const out = {};
  if (!f || typeof f !== 'object') return out;
  for (const [k, r] of Object.entries(FIELDS)) {
    if (!(k in f)) continue;
    if (r.pairs) {
      if (!Array.isArray(f[k])) continue;
      const rows = f[k].map(x => Array.isArray(x) ? [clean(x[0], r.a), clean(x[1], r.b)] : null).filter(x => x && x[0] && x[1]).slice(0, r.max);
      if (rows.length) out[k] = rows;
    } else { const v = clean(f[k], r.max); if (v) out[k] = v; }
  }
  return out;
}
export function cleanHome(f) {
  const out = {};
  if (!f || typeof f !== 'object') return out;
  if (f.hero && typeof f.hero === 'object') { const h = {}; for (const [k, n] of Object.entries(HOME_FIELDS)) if (k in f.hero) { const v = clean(f.hero[k], n); if (v) h[k] = v; } if (Object.keys(h).length) out.hero = h; }
  if (Array.isArray(f.stats)) { const st = f.stats.slice(0, 6).map(x => x && { num: clean(x.num, 12), label: clean(x.label, 40) }).filter(x => x && x.num && x.label); if (st.length) out.stats = st; }
  return out;
}
/* lay pushed edits over the pages in landing/pages.mjs (a page edit for an unknown slug is ignored) */
export function applyEdits(list, edits) {
  const pages = (edits && edits.pages) || {};
  return list.map(p => pages[p.slug] ? Object.assign({}, p, cleanPage(pages[p.slug])) : p);
}
