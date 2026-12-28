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

/* ---- Recent projects (the /projects page): start-to-finish jobs. Kept in the "content" store, shown at once. ----
   { title, cat, type, sqft, dur, desc, photos[], stages[] ('Beginning'|'Middle'|'End'|'' per photo), video, hidden } */
export const PROJECT_CATS = ['Commercial', 'Residential', 'Restoration', 'Specialty'];
export const STAGES = ['Beginning', 'Middle', 'End'];
export const PROJECTS_MAX = 80;
const ptxt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export function cleanProjects(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const p of list.slice(0, PROJECTS_MAX)) {
    if (!p || typeof p !== 'object') continue;
    const title = ptxt(p.title, 90); if (!title) continue;
    const ph = [], st = [];
    (Array.isArray(p.photos) ? p.photos : []).slice(0, 30).forEach((u, i) => { if (workPhotoOk(u)) { ph.push(u); const s = Array.isArray(p.stages) ? p.stages[i] : ''; st.push(STAGES.includes(s) ? s : ''); } });
    if (!ph.length) continue;
    const o = { title, cat: PROJECT_CATS.includes(p.cat) ? p.cat : 'Restoration', type: ptxt(p.type, 60), sqft: ptxt(p.sqft, 30), dur: ptxt(p.dur, 30), desc: ptxt(p.desc, 700), photos: ph };
    if (st.some(Boolean)) o.stages = st;
    if (typeof p.video === 'string' && photoOk(p.video)) o.video = p.video; else o.video = '';
    if (p.hidden === true) o.hidden = true;
    out.push(o);
  }
  return out;
}

/* ---- Every home-page section, editable from the CRM. Goes into the "content" store and shows at once.
   Field types: t = one line, x = paragraph, i = photo, s = list of short lines, b = yes/no.  [label, type, max] ---- */
export const SECTIONS = {
  tiles:       { l: 'Service tiles', list: 8, f: { title: ['Title', 't', 40], text: ['Short line', 't', 80], tag: ['Tag', 't', 20], link: ['Link (e.g. /water-damage-restoration)', 't', 120], image: ['Photo', 'i'], wide: ['Wide tile', 'b'] } },
  news:        { l: 'News & on the job', list: 12, f: { tag: ['Tag', 't', 60], title: ['Title', 't', 120], text: ['Text', 'x', 600], image: ['Photo', 'i'], link: ['Link', 't', 300], pinned: ['Pinned (stays first)', 'b'] } },
  newsPinned:  { l: 'Pinned news (first on the News page)', list: 3, f: { tag: ['Small line', 't', 60], title: ['Title', 't', 120], text: ['Text', 'x', 600], image: ['Photo', 'i'], alt: ['What the picture shows', 't', 160], link: ['Link', 't', 300] } },
  steps:       { l: 'What happens next (steps)', list: 4, f: { title: ['Title', 't', 40], text: ['Text', 'x', 200] } },
  referral:    { l: 'Refer a friend: words and amounts', f: { kicker: ['Small line', 't', 40], pageTitle: ['Headline', 't', 60], pageText: ['Text', 'x', 300], stepsTitle: ['Steps heading', 't', 60], steps: ['Steps (Title | text)', 's', 200, 4], amountsTitle: ['Amounts heading', 't', 60], amounts: ['Amounts (contract | credit), same as in the CRM', 's', 60, 6], memberTitle: ['Member heading', 't', 60], member: ['What a member gets', 's', 140, 6], memberImage: ['Picture', 'i'], memberAlt: ['What the picture shows', 't', 160], rulesTitle: ['Rules heading', 't', 60], rules: ['Rules', 's', 160, 6], formTitle: ['Form heading', 't', 60], formText: ['Form text', 't', 120], formButton: ['Form button', 't', 30], formNote: ['Line above the button', 't', 120], signInText: ['Line for customers', 't', 140] } },
  portal:      { l: 'Customer portal: words', f: { stepsTitle: ['Home: steps heading', 't', 60], homeTitle: ['Home: headline', 't', 60], homeText: ['Home: text', 'x', 300], homePoints: ['Home: facts', 's', 90, 4], homeButton: ['Home: button', 't', 40], homeImage: ['Home: phone picture', 'i'], homeAlt: ['Home: what the picture shows', 't', 160], signIn: ['Sign-in link words', 't', 30], signInLink: ['Sign-in link', 't', 200], kicker: ['Page: small line', 't', 60], pageTitle: ['Page: headline', 't', 80], pageText: ['Page: text', 'x', 500], sampleNote: ['Line under the pictures', 't', 100], howTitle: ['How to get in: heading', 't', 60], how: ['How to get in', 's', 240, 5], howButton: ['How to get in: button', 't', 40], howHelp: ['Help line', 't', 80], howNote: ['Languages line', 'x', 300] } },
  portalKinds: { l: 'Customer portal: kinds of customer', list: 4, f: { name: ['Button', 't', 40], title: ['Heading', 't', 60], points: ['What they see', 's', 140, 4], image: ['Phone picture', 'i'], alt: ['What the picture shows', 't', 160] } },
  beforeAfter: { l: 'Before and after (same room, same spot)', list: 20, f: { project: ['Project (its exact name)', 't', 90], title: ['Words under the photo', 't', 80], before: ['Before photo', 'i'], beforeAlt: ['What the before photo shows', 't', 160], after: ['After photo', 'i'], afterAlt: ['What the after photo shows', 't', 160] } },
  cards:       { l: 'What we do cards', list: 6, f: { title: ['Title', 't', 60], text: ['Text', 'x', 500], button: ['Button', 't', 40], link: ['Link', 't', 300], image: ['Photo', 'i'] } },
  services:    { l: 'Services list', list: 12, f: { title: ['Title', 't', 60], desc: ['Text', 'x', 400], image: ['Photo', 'i'] } },
  about:       { l: 'About us', f: { heading: ['Heading', 't', 120], text1: ['Paragraph 1', 'x', 900], text2: ['Paragraph 2', 'x', 900], bullets: ['Bullets', 's', 120, 10] } },
  team:        { l: 'Team', list: 12, f: { name: ['Name', 't', 60], role: ['Role', 't', 60], email: ['Work e-mail', 't', 80], phone: ['Work phone', 't', 30], bio: ['Bio', 'x', 700], photo: ['Photo', 'i'] } },
  locations:   { l: 'Areas we serve', list: 10, f: { name: ['Town', 't', 60], copy: ['Text', 'x', 500], image: ['Photo', 'i'] } },
  commitments: { l: 'Our commitments', list: 10, f: { title: ['Title', 't', 60], text: ['Text', 'x', 500], image: ['Photo', 'i'] } },
  careers:     { l: 'Careers', f: { heading: ['Heading', 't', 120], text: ['Text', 'x', 900], perks: ['Perks', 's', 100, 10] } },
  careerPaths: { l: 'Career paths', list: 8, f: { title: ['Title', 't', 60], text: ['Text', 'x', 500], image: ['Photo', 'i'] } },
  life:        { l: 'Life at GrayCo', f: { kicker: ['Small line', 't', 60], heading: ['Heading', 't', 80], text: ['Text', 'x', 700], button: ['Button', 't', 60], image: ['Photo', 'i'] } },
  cta:         { l: 'Call to action band', f: { heading: ['Heading', 't', 100], text: ['Text', 'x', 300], button: ['Button', 't', 40] } },
  contact:     { l: 'Contact info', f: { address: ['Address', 't', 160], phone: ['Phone', 't', 30], email: ['E-mail', 't', 80], hours: ['Hours', 't', 160], intro: ['Intro', 'x', 400] } },
  articles:    { l: '📰 News articles', list: 60, f: { title: ['Headline', 't', 120], date: ['Show from (date)', 'd'], until: ['Take down after (optional)', 'd'], tag: ['Tag (e.g. On the job · Bartlett)', 't', 60], image: ['Photo', 'i'], summary: ['Short summary (shows on the card)', 'x', 300], body: ['The article (a blank line starts a new paragraph)', 'x', 8000], pinned: ['Pinned (stays first)', 'b'] } },
  alerts:      { l: '📣 Website alerts (banner, between two dates)', list: 10, f: { text: ['Alert text', 't', 160], start: ['Start (date)', 'd'], end: ['End (date)', 'd'], link: ['Link (e.g. /contact)', 't', 300], linkLabel: ['Link words', 't', 30] } },
  offers:      { l: '🎟 Coupons and offers (between two dates)', list: 12, f: { title: ['Title', 't', 80], offer: ['The offer (only what the owner OK’d)', 't', 60], text: ['Details', 'x', 400], code: ['Code to mention', 't', 30], terms: ['Fine print', 'x', 400], start: ['Start (date)', 'd'], end: ['End (date)', 'd'], image: ['Photo', 'i'] } },
  holidays:    { l: '🎄 Holiday themes (colors, banner, decorations)', f: { christmasOff: ['Christmas (Dec 21–26) — turn OFF this year', 'b'], christmasBanner: ['Christmas banner words (blank = the usual)', 't', 160], christmasStart: ['Christmas — other start date (optional)', 'd'], christmasEnd: ['Christmas — other end date (optional)', 'd'], newyearOff: ['New Year (Dec 28–Jan 2) — turn OFF this year', 'b'], newyearBanner: ['New Year: words beside the countdown (blank = countdown only)', 't', 160], newyearStart: ['New Year — other start date (optional)', 'd'], newyearEnd: ['New Year — other end date (optional)', 'd'], july4Off: ['4th of July (Jul 1–5) — turn OFF this year', 'b'], july4Banner: ['4th of July banner words (blank = the usual)', 't', 160], july4Start: ['4th of July — other start date (optional)', 'd'], july4End: ['4th of July — other end date (optional)', 'd'], halloweenOff: ['Halloween (Oct 28–Nov 1) — turn OFF this year', 'b'], halloweenBanner: ['Halloween banner words (blank = the usual)', 't', 160], halloweenStart: ['Halloween — other start date (optional)', 'd'], halloweenEnd: ['Halloween — other end date (optional)', 'd'], thanksgivingOff: ['Thanksgiving (Mon before–Fri after) — turn OFF this year', 'b'], thanksgivingBanner: ['Thanksgiving banner words (blank = the usual)', 't', 160], thanksgivingStart: ['Thanksgiving — other start date (optional)', 'd'], thanksgivingEnd: ['Thanksgiving — other end date (optional)', 'd'], memorialOff: ['Memorial Day (Fri before–Tue after) — turn OFF this year', 'b'], memorialBanner: ['Memorial Day banner words (blank = the usual)', 't', 160], memorialStart: ['Memorial Day — other start date (optional)', 'd'], memorialEnd: ['Memorial Day — other end date (optional)', 'd'], laborOff: ['Labor Day (Fri before–Tue after) — turn OFF this year', 'b'], laborBanner: ['Labor Day banner words (blank = the usual)', 't', 160], laborStart: ['Labor Day — other start date (optional)', 'd'], laborEnd: ['Labor Day — other end date (optional)', 'd'], veteransOff: ['Veterans Day (Nov 8–12) — turn OFF this year', 'b'], veteransBanner: ['Veterans Day banner words (blank = the usual)', 't', 160], veteransStart: ['Veterans Day — other start date (optional)', 'd'], veteransEnd: ['Veterans Day — other end date (optional)', 'd'] } },
  social:      { l: 'Social links', key: 'footer', f: { google: ['Google profile link', 't', 300], facebook: ['Facebook link', 't', 300], instagram: ['Instagram link', 't', 300], linkedin: ['LinkedIn link', 't', 300] } }
};
const okLink = v => v === '' || /^(\/[\w\-./#?=&%]*|https:\/\/[^\s"'<>]{4,290}|tel:\+?[\d-]{7,16}|mailto:[^\s"'<>]{3,80})$/.test(v);
function cleanObj(fields, o) {
  const out = {};
  for (const [k, [, ty, max, n]] of Object.entries(fields)) {
    const v = o ? o[k] : undefined; if (v === undefined) continue;
    if (ty === 'b') out[k] = v === true;
    else if (ty === 'd') { if (v === '' || /^20\d\d-[01]\d-[0-3]\d$/.test(String(v))) out[k] = String(v); }
    else if (ty === 'i') { if (v === '' || workPhotoOk(v)) out[k] = v; }
    else if (ty === 's') { if (Array.isArray(v)) out[k] = v.map(x => ptxt(x, max)).filter(Boolean).slice(0, n || 10); }
    else { const c = ty === 'x' ? String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').trim().slice(0, max) : ptxt(v, max);
      if (/link$|^link|google|facebook|instagram|linkedin/.test(k) && !okLink(c)) continue; out[k] = c; }
  }
  return out;
}
/* returns the cleaned value, or null when the section is unknown / the shape is wrong */
export function cleanSection(name, val) {
  const S = SECTIONS[name]; if (!S) return null;
  if (S.list) { if (!Array.isArray(val)) return null; return val.slice(0, S.list).map(x => cleanObj(S.f, x)).filter(x => Object.values(x).some(v => v !== '' && v !== false && !(Array.isArray(v) && !v.length))); }
  if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
  return cleanObj(S.f, val);
}
