// node tests/site-pages.test.mjs — the CRM page editor's website side, with an in-memory store and a fake site.
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
process.env.SITE_EDIT_KEY = 'k'.repeat(40); process.env.SITE_BUILD_HOOK = 'https://hook.test/b'; process.env.URL = 'https://grayco-cs.com';
const M = await import('../netlify/functions/site-pages.mjs');
const { applyEdits, cleanPage } = await import('../landing/edits.mjs');
const mem = new Map();
M._setStore({ get: async (k) => mem.has(k) ? JSON.parse(mem.get(k)) : null, setJSON: async (k, v) => { mem.set(k, JSON.stringify(v)); }, set: async (k, v) => { mem.set('media:' + k, v.length); }, delete: async (k) => { mem.delete(k); } });
const html = readFileSync('index.html', 'utf8'); let hooks = 0;
const fetchFake = async (u, o) => { if (u === 'https://grayco-cs.com/') return new Response(html); if (u === 'https://hook.test/b') { hooks++; return new Response('ok'); } if (u.endsWith('/build-info.json')) return new Response(JSON.stringify({ version: '' })); return new Response('no', { status: 404 }); };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const call = async (body, key = process.env.SITE_EDIT_KEY, tsShift = 0) => {
  const raw = JSON.stringify(body), ts = String(Date.now() + tsShift);
  const sig = createHmac('sha256', key).update(ts + '.' + raw).digest('hex');
  const r = await M.handle(new Request('https://grayco-cs.com/.netlify/functions/site-pages', { method: 'POST', body: raw, headers: { 'x-gc-ts': ts, 'x-gc-sig': sig, 'x-nf-client-connection-ip': '1.2.3.4' } }), { fetch: fetchFake });
  return { status: r.status, j: await r.json() };
};
// S1 unsigned / wrong key / stale are refused
ok((await call({ op: 'list' }, 'x'.repeat(40))).status === 401, 'wrong key refused');
ok((await call({ op: 'list' }, undefined, -10 * 60e3)).status === 401, 'stale refused');
// S2 list
let L = await call({ op: 'list' }); ok(L.j.ok && L.j.pages.length >= 20 && L.j.pages.some(p => p.slug === 'mold-remediation'), 'list pages');
ok(L.j.home.current.top && L.j.home.current.top.line1 && L.j.home.current.tiles.length === 6, 'home current: top + 6 tiles');
ok(L.j.photos.length > 10 && L.j.photos.every(p => /^https:/.test(p.url)), 'photo gallery from the projects');
// S3 draft is cleaned: html stripped, unknown fields dropped, unknown slug refused
await call({ op: 'draft', slug: 'bartlett', by: 'a@x', fields: { h1: 'Bartlett <script>x</script> contractor', evil: 'x', faqs: [['Q1?', 'A1'], ['', 'no']] } });
L = await call({ op: 'list' }); const bd = L.j.pages.find(p => p.slug === 'bartlett').draft;
ok(bd && !/[<>]/.test(bd.h1) && !bd.evil && bd.faqs.length === 1, 'draft cleaned ' + JSON.stringify(bd));
ok((await call({ op: 'draft', slug: 'nope', fields: { h1: 'x' } })).status === 400, 'unknown slug');
// S4 preview shows the draft words, not live
const pv = await call({ op: 'preview', slug: 'bartlett' }); ok(pv.j.html.includes('Bartlett script x /script contractor') || pv.j.html.includes('Bartlett scriptx/script contractor') || /Bartlett\s*script/.test(pv.j.html), 'preview has draft');
ok(pv.j.html.includes('noindex'), 'preview noindex');
// S5 home draft + publish: content updated now, pages-live updated, build hook called once, draft cleared
// photo upload: a fake JPEG is accepted, an HTML file posing as a photo is refused
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(40)]).toString('base64');
const up = await call({ op: 'upload', type: 'image/jpeg', data: jpg, name: 'roof.jpg' }); ok(up.j.ok && /^\/\.netlify\/functions\/media\?id=crm-/.test(up.j.url), 'upload a photo');
ok((await call({ op: 'upload', type: 'image/jpeg', data: Buffer.from('<html><script>x</script></html>').toString('base64') })).status === 400, 'fake photo refused');
ok((await call({ op: 'list' })).j.photos[0].url === up.j.url, 'the upload is first in the gallery');
await call({ op: 'draft', slug: 'home', by: 'a@x', fields: { top: { line1: 'We build it', image: up.j.url, evil: 1 }, tiles: [{ title: 'Water', text: 'Dry', image: 'javascript:alert(1)', link: 'javascript:x' }, { title: 'Fire', image: 'https://res.cloudinary.com/x/y.jpg', wide: true }], stats: [{ num: '24/7', label: 'Water line' }] } });
const P = await call({ op: 'publish', by: 'a@x' }); ok(P.j.ok && P.j.deploying && hooks === 1, 'publish ' + JSON.stringify(P.j));
const live = JSON.parse(mem.get('pages-live')); ok(live.pages.bartlett && live.version === P.j.version, 'live saved');
const content = JSON.parse(mem.get('content')); ok(content.top.line1 === 'We build it' && content.top.image === up.j.url && content.top.line2 && !content.top.evil && content.stats.length === 1 && content.projects && content.hero, 'home top merged into the full content, photo kept', content.top);
ok(content.tiles.length === 2 && content.tiles[0].image === '' && content.tiles[0].link === '/services' && content.tiles[1].wide === true, 'tiles: bad photo / link dropped', content.tiles);
ok((await call({ op: 'publish' })).status === 400, 'nothing to push');
// S6 public live read
const r = await M.handle(new Request('https://grayco-cs.com/.netlify/functions/site-pages?live=1', { headers: { 'x-nf-client-connection-ip': '5.6.7.8' } }));
ok((await r.json()).pages.bartlett, 'live=1 read');
// S7 undo restores previous (no pages, content gone back to default) and calls the hook again; backups kept
const U = await call({ op: 'undo', by: 'a@x' }); ok(U.j.ok && hooks === 2, 'undo');
ok(Object.keys(JSON.parse(mem.get('pages-live')).pages).length === 0 && !mem.has('content'), 'undo restored');
ok([...mem.keys()].some(k => k.startsWith('pages-live-backup-')), 'backups kept');
ok((await call({ op: 'undo' })).status === 400, 'nothing left to undo');
// S8 applyEdits only touches known pages and known fields
const out = applyEdits([{ slug: 'a', h1: 'x', services: ['b'] }], { pages: { a: { h1: 'y', services: ['evil'] }, z: { h1: 'q' } } });
ok(out.length === 1 && out[0].h1 === 'y' && out[0].services[0] === 'b', 'applyEdits');
ok(Object.keys(cleanPage({ title: 'x'.repeat(200) })).length === 1 && cleanPage({ title: 'x'.repeat(200) }).title.length === 70, 'limits');
// S9 📸 job photos by kind of work: a running list, before / after pairs, archive (never delete), newest first
const { buildCtx } = await import('../landing/ctx.mjs'); const T = await import('../landing/template.mjs');
L = await call({ op: 'list' }); ok(L.j.work && L.j.work.current.length >= 10 && L.j.work.cats.some(c => c.slug === 'fire-damage-restoration'), 'list: job photos + categories');
const items = L.j.work.current.concat([
  { id: 'pair1', cat: 'water-damage-restoration', kind: 'pair', photos: [[up.j.url, 'wet kitchen'], ['/img/water-floor.jpg', 'dry kitchen']], title: 'Kitchen leak', note: 'Dried and rebuilt', at: '2027-01-05' },
  { id: 'bad1', cat: 'nope', kind: 'photo', photos: [['/img/x.jpg', 'x']] },
  { id: 'bad2', cat: 'home-remodeling', kind: 'photo', photos: [['javascript:alert(1)', 'x']] },
  { id: 'bad3', cat: 'home-remodeling', kind: 'pair', photos: [['/img/a.jpg', 'only one']] }]);
items.find(x => x.id === 'fire-fire-melted').archived = true;
await call({ op: 'draft', slug: '_work', by: 'mm@x', fields: { items } });
const dw = JSON.parse(mem.get('pages-draft')).work; ok(dw.length === L.j.work.current.length + 1 && !dw.some(x => /^bad/.test(x.id)), 'draft: bad photos dropped');
const P2 = await call({ op: 'publish', by: 'a@x' }); ok(P2.j.ok && P2.j.deploying && hooks === 3, 'publish job photos');
const lw = JSON.parse(mem.get('pages-live')); ok(lw.work.some(x => x.id === 'pair1') && lw.work.find(x => x.id === 'fire-fire-melted').archived, 'live: pair added, archived kept');
const C2 = buildCtx(html, lw).ctx; ok(C2.work[0].id === 'pair1' && !C2.work.some(x => x.id === 'fire-fire-melted'), 'shown: newest first, archived hidden');
const water = T.render(C2.all.find(x => x.slug === 'water-damage-restoration'), C2); ok(water.includes('>BEFORE<') && water.includes('>AFTER<') && water.includes('Kitchen leak'), 'service page shows the pair');
const ow = T.renderWork(C2); ok(ow.includes('id="water-damage-restoration"') && !ow.includes('fire-melted.jpg'), 'job photos page grouped, archived out');
const U2 = await call({ op: 'undo', by: 'a@x' }); ok(U2.j.ok && !JSON.parse(mem.get('pages-live')).work, 'undo brings back the earlier list');
// S10 🏗 recent projects, start to finish: stages per photo, archive hides, instant (no build), undo
L = await call({ op: 'list' }); ok(L.j.projects && L.j.projects.current.length >= 1 && L.j.projects.stages.includes('Middle'), 'list: projects');
const pj = L.j.projects.current.concat([
  { title: 'Kitchen fire, start to finish', cat: 'Restoration', desc: 'Burned out, gutted, rebuilt', photos: ['/img/fire-room.jpg', up.j.url, '/img/water-kitchen.jpg', 'javascript:x'], stages: ['Beginning', 'Middle', 'End', 'End'] },
  { title: 'No photos', cat: 'Restoration', photos: [] }, { title: '', photos: ['/img/a.jpg'] }]);
pj[0].hidden = true;
await call({ op: 'draft', slug: '_projects', by: 'mm@x', fields: { items: pj } });
const dp = JSON.parse(mem.get('pages-draft')).projects; ok(dp.length === L.j.projects.current.length + 1 && dp[dp.length - 1].photos.length === 3 && dp[dp.length - 1].stages[1] === 'Middle', 'draft: bad photos/projects dropped, stages kept');
const h0 = hooks; const P3 = await call({ op: 'publish', by: 'a@x' }); ok(P3.j.ok && !P3.j.deploying && hooks === h0, 'projects publish at once, no build');
const cp = JSON.parse(mem.get('content')).projects; ok(cp[0].hidden === true && cp[cp.length - 1].title.startsWith('Kitchen fire'), 'content: archived kept, new project in');
const U3 = await call({ op: 'undo', by: 'a@x' }); ok(U3.j.ok && !mem.has('content'), 'undo projects');
// S11 every home section from the CRM: news list, social links merge (tracking IDs kept), bad links dropped, instant
L = await call({ op: 'list' }); ok(L.j.sections && L.j.sections.schema.news && L.j.sections.current.news.length >= 1, 'list: sections');
const nw = L.j.sections.current.news.slice(); nw.unshift({ tag: 'On the job', title: 'New roof in Bartlett', text: 'Done.', image: '/img/fire-room.jpg', link: 'javascript:alert(1)' });
ok((await call({ op: 'draft', slug: '_sections', by: 'mm@x', fields: { name: 'news', value: nw } })).j.ok, 'draft news');
ok((await call({ op: 'draft', slug: '_sections', by: 'mm@x', fields: { name: 'social', value: { facebook: 'https://facebook.com/grayco', google: 'nope' } } })).j.ok, 'draft social');
ok((await call({ op: 'draft', slug: '_sections', fields: { name: 'evil', value: {} } })).status === 400, 'unknown section refused');
const h1 = hooks; const P4 = await call({ op: 'publish', by: 'a@x' }); ok(P4.j.ok && hooks === h1, 'sections publish at once');
const c4 = JSON.parse(mem.get('content')); ok(c4.news[0].title === 'New roof in Bartlett' && !c4.news[0].link, 'news: added, bad link dropped');
ok(c4.footer.facebook === 'https://facebook.com/grayco' && c4.footer.license && !('google' in c4.footer && c4.footer.google === 'nope'), 'social merged, footer kept');
ok((await call({ op: 'undo', by: 'a@x' })).j.ok && !mem.has('content'), 'undo sections');
// S12 📰 articles, 📣 alerts and 🎟 offers with dates: bad dates dropped, live at once, undo
await call({ op: 'draft', slug: '_sections', by: 'mm@x', fields: { name: 'alerts', value: [{ text: 'Frozen pipe? 24/7', start: '2026-12-15', end: '2027-02-28', link: '/water-damage-restoration' }, { text: 'Bad dates', start: '12/15/26', end: 'x' }] } });
await call({ op: 'draft', slug: '_sections', by: 'mm@x', fields: { name: 'offers', value: [{ title: 'Free estimates', offer: 'Free estimate', start: '2026-12-15', end: '2027-01-31', link: 'javascript:x' }] } });
await call({ op: 'draft', slug: '_sections', by: 'mm@x', fields: { name: 'articles', value: [{ title: 'New roof in Bartlett', date: '2026-12-15', body: 'Para 1\n\nPara 2 <script>', image: '/img/fire-room.jpg' }] } });
const h2 = hooks; const P5 = await call({ op: 'publish', by: 'a@x' }); ok(P5.j.ok && hooks === h2, 'news / alerts / offers publish at once');
const c5 = JSON.parse(mem.get('content'));
ok(c5.alerts.length === 2 && c5.alerts[0].end === '2027-02-28' && !c5.alerts[1].start && !c5.alerts[1].end, 'alert dates kept, bad dates dropped');
ok(c5.offers[0].offer === 'Free estimate' && c5.articles[0].body.includes('Para 2') && !c5.articles[0].body.includes('<'), 'offer and article saved, no tags');
ok((await call({ op: 'undo', by: 'a@x' })).j.ok && !mem.has('content'), 'undo news / alerts / offers');
// S13 🎄 holiday themes from the CRM: off / words / dates kept, anything else dropped
{ const { cleanSection } = await import('../landing/edits.mjs'); const hv = cleanSection('holidays', { christmasOff: true, newyearBanner: 'Happy New Year <script>', july4Start: '2027-07-02', july4End: 'nope', evil: 1 });
  ok(hv.christmasOff === true && hv.newyearBanner === 'Happy New Year script' && hv.july4Start === '2027-07-02' && !('july4End' in hv) && !('evil' in hv), 'holidays cleaned'); }
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
