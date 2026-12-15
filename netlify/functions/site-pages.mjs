// Website page editing from the GrayCo CRM (📣 Marketing → 🌐 Website).
//
// WHO: only the CRM's own server (netlify/functions/site-edit.js there) — every call is signed with SITE_EDIT_KEY (the
// same secret on both Netlify sites; HMAC-SHA256 over "<timestamp>.<body>", 5-minute window). The CRM decides who may
// edit (admins and the Marketing Manager) and who may push live (admins, or an admin approving the Marketing Manager's
// ✅ Approvals card). The one public read is GET ?live=1: the PUSHED page words (public text anyway), for the build.
//
// WHAT it keeps (Netlify Blobs store "grayco-site", next to the gear editor's "content"):
//   pages-draft   { pages: { slug: fields }, home: { hero, stats }, by: { slug: email }, at }      saved, not live
//   pages-live    { pages: { slug: fields }, version, at, by }                                    read by every build
//   pages-history [ { version, at, by, slugs, undo } ]  + pages-live-backup-<version>, content-backup-push-<version>
//                 every push keeps what it replaced (archive, never delete); "undo" puts the last one back.
// Home page words (hero, stats) go into "content" — the gear editor's document — and show at once; service and town
// pages are static HTML (for Google and AI search), so a push starts a new deploy with SITE_BUILD_HOOK (~1–2 minutes).
import { getStore } from '@netlify/blobs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { limited } from './_guard.mjs';
import { cleanPage, cleanHome, FIELDS, photoOk, cleanWork, cleanProjects, PROJECT_CATS, STAGES, SECTIONS, cleanSection } from '../../landing/edits.mjs';
import { SEED_WORK, WORK_CATS } from '../../landing/work.mjs';
import { buildCtx, contentOf } from '../../landing/ctx.mjs';
import { render } from '../../landing/template.mjs';

const SITE = (process.env.URL || 'https://grayco-cs.com').replace(/\/$/, '');
const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
let STORE = null;
export function _setStore(x) { STORE = x; }   /* tests */
const store = () => STORE || getStore('grayco-site');
const readJ = async (k, d) => { try { const v = await store().get(k, { type: 'json' }); return v == null ? d : v; } catch (e) { return d; } };

export function signed(key, ts, sig, raw, now = Date.now()) {
  if (!key || key.length < 32 || !/^\d{10,14}$/.test(String(ts)) || !/^[a-f0-9]{64}$/.test(String(sig))) return false;
  if (Math.abs(now - Number(ts)) > 5 * 60e3) return false;
  const want = createHmac('sha256', key).update(ts + '.' + raw).digest();
  const got = Buffer.from(sig, 'hex');
  return got.length === want.length && timingSafeEqual(got, want);
}

let htmlCache = null;
async function siteHtml(deps) {
  if (htmlCache && Date.now() - htmlCache.at < 5 * 60e3) return htmlCache.html;
  const r = await (deps.fetch || fetch)(SITE + '/', { headers: { 'user-agent': 'GrayCo-site-pages' } });
  if (!r.ok) throw new Error('could not read the home page (' + r.status + ')');
  const html = await r.text(); htmlCache = { html, at: Date.now() }; return html;
}
const FIELD_KEYS = Object.keys(FIELDS);
const fieldsOf = p => { const o = {}; FIELD_KEYS.forEach(k => { if (p[k] != null && p[k] !== '') o[k] = p[k]; }); return o; };
const labelOf = p => p.kind === 'town' ? p.town + ', ' + p.state : p.serviceType;

async function list(deps) {
  const html = await siteHtml(deps);
  const live = await readJ('pages-live', { pages: {}, version: '' }), draft = await readJ('pages-draft', { pages: {}, home: null, by: {} });
  const { all } = buildCtx(html, { pages: {} });
  const content = (await readJ('content', null)) || contentOf(html), defs = contentOf(html);
  const photos = []; const seen = new Set();
  (await readJ('pages-uploads', [])).slice(-40).reverse().forEach(u => { if (!seen.has(u.url)) { seen.add(u.url); photos.push({ url: u.url, label: u.name || 'Uploaded', uploaded: true }); } });
  (content.projects || defs.projects || []).forEach(p => (p.photos || []).slice(0, 4).forEach(u => { if (photoOk(u) && !seen.has(u) && !/\.(mp4|mov|webm)$/i.test(u)) { seen.add(u); photos.push({ url: u, label: p.title }); } }));
  const hist = (await readJ('pages-history', [])).slice(-8).reverse().map(h => ({ version: h.version, at: h.at, by: h.by, slugs: h.slugs, undone: !!h.undone, isUndo: !!h.isUndo }));
  let built = ''; try { const r = await (deps.fetch || fetch)(SITE + '/build-info.json', { headers: { 'cache-control': 'no-cache' } }); if (r.ok) built = String((await r.json()).version || ''); } catch (e) {}
  return {
    ok: true, site: SITE,
    pages: all.map(p => ({ slug: p.slug, kind: p.kind, label: labelOf(p), url: SITE + '/' + p.slug, defaults: fieldsOf(p), live: live.pages[p.slug] || null, draft: draft.pages[p.slug] || null, by: (draft.by || {})[p.slug] || '' })),
    home: { current: { top: Object.assign({}, defs.top, content.top || {}), tiles: content.tiles && content.tiles.length ? content.tiles : defs.tiles || [], stats: content.stats || [] }, draft: draft.home || null, by: (draft.by || {}).home || '' },
    photos: photos.slice(0, 120),
    live: { version: live.version || '', at: live.at || '', by: live.by || '', built, isLive: !live.version || built === live.version },
    work: { current: Array.isArray(live.work) ? live.work : SEED_WORK, draft: Array.isArray(draft.work) ? draft.work : null, by: (draft.by || {})._work || '',
      cats: all.filter(p => p.kind !== 'town').map(p => ({ slug: p.slug, label: p.serviceType })) },
    sections: { schema: SECTIONS, current: Object.fromEntries(Object.entries(SECTIONS).map(([n, S]) => [n, (content[S.key || n] !== undefined ? content[S.key || n] : defs[S.key || n]) || (S.list ? [] : {})])), draft: draft.sections || null, by: (draft.by || {})._sections || '' },
    projects: { current: content.projects || defs.projects || [], draft: Array.isArray(draft.projects) ? draft.projects : null, by: (draft.by || {})._projects || '', cats: PROJECT_CATS, stages: STAGES },
    history: hist, setup: { buildHook: !!process.env.SITE_BUILD_HOOK }
  };
}

async function saveDraft(b) {
  const d = await readJ('pages-draft', { pages: {}, home: null, by: {} }); d.by = d.by || {};
  const by = String(b.by || '').slice(0, 120);
  if (b.slug === '_sections') { const nm = String(b.fields && b.fields.name || ''); if (!SECTIONS[nm]) return json({ ok: false, error: 'Unknown section.' }, 400); d.sections = d.sections || {};
    if (b.fields.reset === true) delete d.sections[nm]; else { const v = cleanSection(nm, b.fields.value); if (!v) return json({ ok: false, error: 'That section did not look right.' }, 400); d.sections[nm] = v; }
    if (Object.keys(d.sections).length) d.by._sections = by; else { delete d.sections; delete d.by._sections; } }
  else if (b.slug === '_projects') { if (b.fields && b.fields.reset === true) { delete d.projects; delete d.by._projects; } else { const pr = cleanProjects(b.fields && b.fields.items); if (!pr) return json({ ok: false, error: 'Projects list missing.' }, 400); d.projects = pr; d.by._projects = by; } }
  else if (b.slug === '_work') { const w = cleanWork(b.fields && b.fields.items, WORK_CATS); if (b.fields && b.fields.reset === true) { delete d.work; delete d.by._work; } else { d.work = w; d.by._work = by; } }
  else if (b.slug === 'home') { const h = cleanHome(b.fields); if (Object.keys(h).length) { d.home = h; d.by.home = by; } else { d.home = null; delete d.by.home; } }
  else {
    const html = await siteHtml(b.__deps || {}); const { all } = buildCtx(html, { pages: {} });
    if (!all.some(p => p.slug === b.slug)) return json({ ok: false, error: 'Unknown page.' }, 400);
    const f = cleanPage(b.fields);
    if (Object.keys(f).length) { d.pages[b.slug] = f; d.by[b.slug] = by; } else { delete d.pages[b.slug]; delete d.by[b.slug]; }
  }
  d.at = new Date().toISOString();
  await store().setJSON('pages-draft', d);
  return json({ ok: true });
}

async function preview(b, deps) {
  if (b.slug === 'home') return json({ ok: true, html: null });
  const html = await siteHtml(deps);
  const live = await readJ('pages-live', { pages: {} }), d = await readJ('pages-draft', { pages: {} });
  const pages = Object.assign({}, live.pages, d.pages);
  if (b.fields) pages[b.slug] = cleanPage(b.fields);
  const { all, ctx } = buildCtx(html, { pages });
  const p = all.find(x => x.slug === b.slug); if (!p) return json({ ok: false, error: 'Unknown page.' }, 400);
  const out = render(p, ctx).replace('<head>', '<head><base href="' + SITE + '/"><meta name="robots" content="noindex">');
  return json({ ok: true, html: '<!-- PREVIEW — not live -->' + out });
}

/* a photo from the CRM (already shrunk there): the same checks as the gear editor's upload-media — photos only */
const MAGIC = { 'image/jpeg': b => b[0] === 0xff && b[1] === 0xd8, 'image/png': b => b[0] === 0x89 && b[1] === 0x50, 'image/webp': b => b.subarray(8, 12).toString() === 'WEBP' };
async function upload(b) {
  const type = String(b.type || '').toLowerCase();
  if (!MAGIC[type]) return json({ ok: false, error: 'Photos only (JPEG, PNG or WebP).' }, 400);
  const bytes = Buffer.from(String(b.data || ''), 'base64');
  if (bytes.length < 12 || bytes.length > 3 * 1024 * 1024) return json({ ok: false, error: 'The photo must be under 3 MB.' }, 400);
  if (!MAGIC[type](bytes)) return json({ ok: false, error: 'That file is not the kind of photo it says it is.' }, 400);
  const id = 'crm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name = String(b.name || '').replace(/[^\w .()-]/g, '').slice(0, 80);
  await (STORE || getStore('grayco-media')).set(id, bytes, { metadata: { type, name } });
  const url = '/.netlify/functions/media?id=' + id;
  const l = await readJ('pages-uploads', []); l.push({ url, name, at: new Date().toISOString(), by: String(b.by || '').slice(0, 120) });
  await store().setJSON('pages-uploads', l.slice(-500));
  return json({ ok: true, url });
}

async function deploy(deps) {
  const hook = process.env.SITE_BUILD_HOOK;
  if (!hook) return false;
  const r = await (deps.fetch || fetch)(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  return r.ok;
}

async function publish(b, deps) {
  const d = await readJ('pages-draft', { pages: {}, home: null, by: {} });
  const workEdit = Array.isArray(d.work);
  const slugs = Object.keys(d.pages || {}).concat(workEdit ? ['_work'] : []); const homeEdit = (d.home && Object.keys(d.home).length) || Array.isArray(d.projects) || !!(d.sections && Object.keys(d.sections).length);
  if (!slugs.length && !homeEdit) return json({ ok: false, error: 'Nothing to push — save a change first.' }, 400);
  if (slugs.length && !process.env.SITE_BUILD_HOOK) return json({ ok: false, error: 'The website needs its build hook (SITE_BUILD_HOOK) before service and town pages can be pushed.' }, 503);
  const version = Date.now().toString(36), at = new Date().toISOString(), by = String(b.by || '').slice(0, 120);
  const live = await readJ('pages-live', { pages: {}, version: '' });
  const undo = {};
  if (slugs.length) {
    await store().setJSON('pages-live-backup-' + version, live); undo.pagesLive = 'pages-live-backup-' + version;
    const next = { pages: Object.assign({}, live.pages), version, at, by };
    if (Array.isArray(live.work)) next.work = live.work;
    slugs.forEach(sl => { if (sl === '_work') next.work = cleanWork(d.work, WORK_CATS); else next.pages[sl] = cleanPage(d.pages[sl]); });
    await store().setJSON('pages-live', next);
  }
  if (homeEdit) {
    const html = await siteHtml(deps);
    const cur = (await readJ('content', null));
    if (cur) { await store().setJSON('content-backup-push-' + version, cur); undo.content = 'content-backup-push-' + version; } else undo.content = '';
    const base = cur || contentOf(html);
    const h = d.home || {};
    if (Array.isArray(d.projects)) base.projects = cleanProjects(d.projects);
    Object.entries(d.sections || {}).forEach(([nm, v]) => { const S = SECTIONS[nm], c = S && cleanSection(nm, v); if (!c) return; const k = S.key || nm; base[k] = S.list ? c : Object.assign({}, base[k] || {}, c); });
    if (h.top) base.top = Object.assign({}, base.top || {}, d.home.top);
    if (h.tiles) base.tiles = h.tiles;
    if (h.stats) base.stats = h.stats;
    await store().setJSON('content', base);
  }
  const hist = await readJ('pages-history', []);
  hist.push({ version, at, by, slugs: slugs.concat(d.home && Object.keys(d.home).length ? ['home'] : [], Array.isArray(d.projects) ? ['_projects'] : [], Object.keys(d.sections || {}).map(n => 'section:' + n)), undo });
  await store().setJSON('pages-history', hist.slice(-200));
  await store().setJSON('pages-draft', { pages: {}, home: null, by: {}, at });   /* the work list draft is cleared with the rest */
  const built = slugs.length ? await deploy(deps) : true;
  return json({ ok: true, version, pages: slugs.length, home: !!homeEdit, deploying: slugs.length > 0, deployStarted: built });
}

async function undoLast(b, deps) {
  const hist = await readJ('pages-history', []);
  const h = [...hist].reverse().find(x => !x.undone && !x.isUndo);
  if (!h) return json({ ok: false, error: 'There is no push to undo.' }, 400);
  const version = Date.now().toString(36), at = new Date().toISOString(), by = String(b.by || '').slice(0, 120);
  let pages = false;
  if (h.undo.pagesLive) { const prev = await readJ(h.undo.pagesLive, { pages: {} }); const cur = await readJ('pages-live', { pages: {} });
    await store().setJSON('pages-live-backup-' + version, cur); const back = { pages: prev.pages || {}, version, at, by }; if (Array.isArray(prev.work)) back.work = prev.work; await store().setJSON('pages-live', back); pages = true; }
  if (h.undo.content !== undefined) { const cur = await readJ('content', null); if (cur) await store().setJSON('content-backup-push-' + version, cur);
    if (h.undo.content) await store().setJSON('content', await readJ(h.undo.content, cur)); else await store().delete('content'); }
  h.undone = at;
  hist.push({ version, at, by, slugs: h.slugs, isUndo: true, undo: {} });
  await store().setJSON('pages-history', hist.slice(-200));
  const built = pages ? await deploy(deps) : true;
  return json({ ok: true, version, undid: h.version, deploying: pages, deployStarted: built });
}

export async function handle(req, deps = {}) {
  const u = new URL(req.url);
  if (req.method === 'GET' && u.searchParams.get('live') === '1') {
    if (await limited(req, 'site-pages-live', 60, 60e3, { memoryOnly: true })) return json({ error: 'Too many requests' }, 429);
    return json(await readJ('pages-live', { pages: {}, version: '' }));
  }
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
  if (await limited(req, 'site-pages', 300, 3600e3)) return json({ ok: false, error: 'Too many requests — wait a few minutes.' }, 429);
  const raw = await req.text();
  if (raw.length > 4500000) return json({ ok: false, error: 'Too large' }, 413);
  if (!process.env.SITE_EDIT_KEY) return json({ ok: false, error: 'Website editing is off until SITE_EDIT_KEY is set on the website.' }, 503);
  if (!signed(process.env.SITE_EDIT_KEY, req.headers.get('x-gc-ts'), req.headers.get('x-gc-sig'), raw)) return json({ ok: false, error: 'Not signed by the CRM.' }, 401);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ ok: false, error: 'Bad request' }, 400); }
  try {
    if (b.op === 'list') return json(await list(deps));
    if (b.op === 'draft') return await saveDraft(Object.assign(b, { __deps: deps }));
    if (b.op === 'preview') return await preview(b, deps);
    if (b.op === 'publish') return await publish(b, deps);
    if (b.op === 'undo') return await undoLast(b, deps);
    if (b.op === 'upload') return await upload(b);
    return json({ ok: false, error: 'Unknown request' }, 400);
  } catch (e) { return json({ ok: false, error: 'The website could not do that: ' + String(e && e.message || e).slice(0, 160) }, 500); }
}
export default req => handle(req);
