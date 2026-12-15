// Page edits made in the GrayCo CRM (📣 Marketing → 🌐 Website). The CRM never changes code: it saves the words of a page
// (the fields below) in the website's own store (netlify/functions/site-pages.mjs), and every deploy lays the PUSHED
// words over landing/pages.mjs (build-pages.mjs → applyEdits). Only these fields, only text, only known pages.
export const FIELDS = {
  title: { max: 70 }, desc: { max: 170 }, kicker: { max: 90 }, h1: { max: 110 }, intro: { max: 900 },
  bullets: { pairs: true, max: 10, a: 70, b: 260 }, steps: { pairs: true, max: 6, a: 50, b: 200 }, faqs: { pairs: true, max: 12, a: 160, b: 700 }
};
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
export const TOP_FIELDS = { kicker: 120, line1: 40, line2: 40, desc: 400, cta: 60 };
/* a photo is a link to an https picture or one uploaded to this site (/.netlify/functions/media?id=…) */
export const photoOk = u => typeof u === 'string' && (/^https:\/\/[^\s"'<>()]{8,600}$/.test(u) || /^\/\.netlify\/functions\/media\?id=[\w-]{1,64}$/.test(u));
const linkOk = u => typeof u === 'string' && (/^\/[a-z0-9\-/]{0,80}$/.test(u) || /^https:\/\/[^\s"'<>()]{8,300}$/.test(u));
/* the home page top (CONTENT.top), its service tiles (CONTENT.tiles) and the numbers (CONTENT.stats) */
export function cleanHome(f) {
  const out = {};
  if (!f || typeof f !== 'object') return out;
  if (f.top && typeof f.top === 'object') {
    const t = {}; for (const [k, n] of Object.entries(TOP_FIELDS)) if (k in f.top) { const v = clean(f.top[k], n); if (v) t[k] = v; }
    if (photoOk(f.top.image)) t.image = f.top.image;
    if (Array.isArray(f.top.trust)) { const tr = f.top.trust.map(x => clean(x, 48)).filter(Boolean).slice(0, 6); if (tr.length) t.trust = tr; }
    if (Object.keys(t).length) out.top = t;
  }
  if (Array.isArray(f.tiles)) {
    const tl = f.tiles.slice(0, 8).map(x => x && { title: clean(x.title, 40), text: clean(x.text, 80), tag: clean(x.tag, 12), link: linkOk(x.link) ? x.link : '/services', image: photoOk(x.image) ? x.image : '', wide: x.wide === true })
      .filter(x => x && x.title);
    if (tl.length) out.tiles = tl.map(x => { const y = Object.assign({}, x); if (!y.tag) delete y.tag; if (!y.wide) delete y.wide; return y; });
  }
  if (Array.isArray(f.stats)) { const st = f.stats.slice(0, 6).map(x => x && { num: clean(x.num, 12), label: clean(x.label, 40) }).filter(x => x && x.num && x.label); if (st.length) out.stats = st; }
  return out;
}
/* lay pushed edits over the pages in landing/pages.mjs (a page edit for an unknown slug is ignored) */
export function applyEdits(list, edits) {
  const pages = (edits && edits.pages) || {};
  return list.map(p => pages[p.slug] ? Object.assign({}, p, cleanPage(pages[p.slug])) : p);
}

/* ── 📸 Job photos: one running list per kind of work (owner, 15 Dec 2026: "post the jobs by work not by job … a running
   list of photos, before and afters"). An item is one photo or a before / after pair; archived items stay in the list
   (never deleted) and are not shown. The categories are the service pages. */
export const WORK_MAX = 400;
const localImg = u => typeof u === 'string' && /^\/img\/[\w-]{1,60}\.(jpg|jpeg|png|webp)$/.test(u);
export const workPhotoOk = u => localImg(u) || photoOk(u);
export function cleanWork(list, cats) {
  if (!Array.isArray(list)) return [];
  const ok = new Set(cats || []), seen = new Set();
  return list.slice(0, WORK_MAX).map(x => {
    if (!x || typeof x !== 'object') return null;
    const id = String(x.id || '').replace(/[^\w-]/g, '').slice(0, 40); if (!id || seen.has(id)) return null;
    if (!ok.has(x.cat)) return null;
    const kind = x.kind === 'pair' ? 'pair' : 'photo';
    const ph = (Array.isArray(x.photos) ? x.photos : []).slice(0, kind === 'pair' ? 2 : 1).map(p => Array.isArray(p) && workPhotoOk(p[0]) ? [p[0], clean(p[1], 160)] : null);
    if (ph.length !== (kind === 'pair' ? 2 : 1) || ph.some(p => !p)) return null;
    seen.add(id);
    const at = /^\d{4}-\d{2}-\d{2}/.test(String(x.at || '')) ? String(x.at).slice(0, 24) : '2026-01-01';
    const o = { id, cat: x.cat, kind, photos: ph, title: clean(x.title, 70), note: clean(x.note, 220), at };
    if (x.archived === true) o.archived = true;
    return o;
  }).filter(Boolean);
}
/* the photos shown: pushed list, else the starting list; newest first, archived left out */
export function shownWork(seed, edits, cats) {
  const list = edits && Array.isArray(edits.work) ? cleanWork(edits.work, cats) : seed;
  return list.map((x, i) => [x, i]).filter(([x]) => !x.archived).sort((a, b) => (a[0].at < b[0].at ? 1 : a[0].at > b[0].at ? -1 : a[1] - b[1])).map(([x]) => x);
}
