// node tests/holiday.test.mjs — holidays: a normal day loads and changes nothing; on a holiday the colors and the banner
// are there before the first paint; index.html carries landing/holiday-head.mjs word for word; the day's file only moves
// transform, opacity and clip-path; the CRM's switches (off, words, dates) keep working.
import { readFileSync, readdirSync } from 'node:fs';
import { HOL_HEAD } from '../landing/holiday-head.mjs';
const html = readFileSync('index.html', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b); return i < 0 || j < 0 ? null : html.slice(i + a.length, j); };
ok(between('/*gc-hol-head*/', '/*gc-hol-head-end*/') === HOL_HEAD, 'index.html head lines = HOL_HEAD');
ok(html.indexOf('/*gc-hol-head*/') < html.indexOf('</head>') && html.indexOf('__GC_SPA__ = 1') < html.indexOf('/*gc-hol-head*/'), 'in <head>, after the home page says who it is');
ok(!/<script[^>]+src="\/holiday/.test(html), 'index.html does not load a holiday file by itself');
const { render } = await import('../landing/template.mjs'); const { buildCtx } = await import('../landing/ctx.mjs');
const { all, ctx } = buildCtx(html, { pages: {}, version: '' }); const page = render(all.find(p => p.slug === 'water-damage-restoration'), ctx);
ok(page.includes(HOL_HEAD) && page.indexOf(HOL_HEAD) < page.indexOf('</head>') && !/<script[^>]+src="\/holiday/.test(page), 'landing page carries the head lines and loads no holiday file by itself');
ok(HOL_HEAD.length < 7000, 'the head lines stay small (' + HOL_HEAD.length + ')');

/* a page that is only a head: run the lines on a given day and see what they did */
function visit(dateStr, opt = {}) {
  const store = () => { const m = new Map(Object.entries(opt.store || {})); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; };
  const made = [], el = tag => ({ tag, style: { setProperty(){} }, attrs: {}, kids: [], setAttribute(k, v){ this.attrs[k] = v; }, appendChild(c){ this.kids.push(c); c.parentNode = this; made.includes(c) || made.push(c); return c; },
    insertBefore(c){ this.kids.unshift(c); c.parentNode = this; return c; }, remove(){ if (this.parentNode) { this.parentNode.kids = this.parentNode.kids.filter(x => x !== this); this.parentNode = null; } } });
  const html = el('html'); html.removeAttribute = k => { delete html.attrs[k]; }; html.classList = { add(){}, remove(){}, contains(){ return false; } };
  const head = el('head'), body = opt.noBody ? null : el('body'); if (body) body.firstChild = null;
  const doc = { documentElement: html, head, body, createElement: el, createTextNode: t => ({ text: t }) };
  const RealDate = Date; const fixed = new RealDate(dateStr + 'T' + (opt.time || '10:00:00'));
  class D extends RealDate { constructor(...a){ if (a.length) super(...a); else super(fixed.getTime()); } static now(){ return fixed.getTime(); } }
  const win = { localStorage: store(), sessionStorage: store(), addEventListener(){ win.asked = true; }, __GC_SPA__: opt.spa ? 1 : 0, location: { search: opt.search || '' } };
  new Function('window', 'document', 'Date', 'localStorage', 'sessionStorage', 'location', 'URLSearchParams', 'MutationObserver', HOL_HEAD)(win, doc, D, win.localStorage, win.sessionStorage, win.location, URLSearchParams, class { observe(){} disconnect(){} });
  return { win, html, head, body, scripts: head.kids.filter(k => k.tag === 'script').map(k => k.src), style: (head.kids.find(k => k.tag === 'style') || {}).textContent || '', banner: body && body.kids.find(k => k.attrs && k.id === 'gcHoliday') };
}
// a normal day: nothing set, nothing loaded
let v = visit('2027-03-10');
ok(!v.html.attrs['data-holiday'] && !v.scripts.length && !v.style && !v.body.kids.length, 'normal day: no colors, no banner, no files');
v = visit('2027-01-05'); ok(!v.html.attrs['data-holiday'] && !v.scripts.length, 'January 5: New Year is over by itself');
// New Year: December 28 to January 4, colors + banner at once, two small files, never render-blocking
for (const day of ['2026-12-28', '2026-12-31', '2027-01-01', '2027-01-04']) { v = visit(day);
  ok(v.html.attrs['data-holiday'] === 'newyear', day + ' is New Year');
  ok(/--ink:#0C1030/.test(v.style) && /\.callbar a:first-child/.test(v.style) && /#gcHoliday\{/.test(v.style), day + ': colors, call bar and banner styled in the head');
  ok(v.banner && v.banner.kids[0].text === 'Happy New Year from all of us at GrayCo!' && v.banner.kids[1].attrs['aria-label'] === 'Close', day + ': banner in the page with a close button');
  ok(v.scripts.join() === '/holiday.js,/holiday/newyear.js' && head_async(v), day + ': loads the shared part and its own file, not blocking'); }
function head_async(v){ return v.head.kids.filter(k => k.tag === 'script').every(k => k.async === false); }   /* inserted by script = never blocks the page; false keeps their order */
// the other days keep working, from the classic file
for (const [day, k] of [['2027-05-31', 'memorial'], ['2027-07-04', 'july4'], ['2027-09-06', 'labor'], ['2027-10-31', 'halloween'], ['2027-11-11', 'veterans'], ['2027-11-25', 'thanksgiving'], ['2027-12-25', 'christmas']]) {
  v = visit(day); ok(v.html.attrs['data-holiday'] === k && v.scripts[1] === '/holiday/classic.js', day + ' is ' + k); }
// the CRM's switches, remembered from the last visit, count before the first paint
const mem = o => ({ store: { gc_hol: JSON.stringify({ t: Date.parse('2026-12-30T09:30:00'), o }) } });
v = visit('2026-12-30', mem({ newyearOff: true })); ok(!v.html.attrs['data-holiday'] && !v.scripts.length, 'turned off in the CRM: off from the first paint');
v = visit('2026-12-30', mem({ newyearBanner: 'See you in the new year' })); ok(v.banner.kids[0].text === 'See you in the new year', 'banner words from the CRM');
v = visit('2027-01-08', mem({ newyearStart: '2027-01-06', newyearEnd: '2027-01-09' })); ok(v.html.attrs['data-holiday'] === 'newyear', 'other dates from the CRM');
v = visit('2026-12-30', mem({ newyearStart: '2027-01-06', newyearEnd: '2027-01-09' })); ok(!v.html.attrs['data-holiday'], 'other dates replace the usual ones');
// the home page passes fresh switches on; turning the day off takes it away again
v = visit('2026-12-30', { spa: true }); ok(!v.win.asked, 'home page: the head lines ask the server nothing');
ok(v.win.GCHoliday.apply({ newyearOff: true }) === '' && !v.html.attrs['data-holiday'] && !v.body.kids.length && !v.head.kids.some(k => k.tag === 'style'), 'CRM turns it off while the page is open: colors and banner go');
ok(JSON.parse(v.win.localStorage.getItem('gc_hol')).o.newyearOff === true, 'and it is remembered for the next page');
ok(v.win.GCHoliday.apply(null) === 'newyear' && v.body.kids.length === 1, 'turned on again: back');
v = visit('2026-12-30'); ok(v.win.asked, 'other pages: ask once (nothing remembered yet)');
v = visit('2026-12-30', mem({})); ok(!v.win.asked, 'other pages: not again within the hour');
// the banner the visitor closed stays closed for the visit; a preview works on any day
v = visit('2026-12-30', { store: { gc_hol_x: 'newyear|Happy New Year from all of us at GrayCo!' } }); ok(v.html.attrs['data-holiday'] === 'newyear' && !v.banner, 'closed banner stays closed');
v = visit('2027-03-10', { search: '?holiday=newyear' }); ok(v.html.attrs['data-holiday'] === 'newyear', '?holiday=newyear previews it');
v = visit('2026-12-30', { noBody: true }); ok(v.html.attrs['data-holiday'] === 'newyear', 'runs before <body> exists');

// the files: no outside address, no emoji in the built days, only cheap properties move, sound never
const base = readFileSync('holiday.js', 'utf8'), ny = readFileSync('holiday/newyear.js', 'utf8');
for (const [n, s] of [['holiday.js', base], ['holiday/newyear.js', ny], ['head', HOL_HEAD]]) {
  ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(s), n + ': nothing from another site');
  ok(!/Audio|\.play\(|setInterval/.test(s), n + ': no sound, no timer that runs for ever'); }
ok(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(ny), 'New Year: drawn, no emoji');
for (const m of ny.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const p of m[2].matchAll(/([a-z-]+)\s*:/g))
  ok(['transform', 'opacity', 'clip-path'].includes(p[1]), 'keyframes ' + m[1] + ' animates ' + p[1]);
ok(/transition:(opacity|transform)[^;}]*/.test(ny) && !/transition:(?!opacity|transform)/.test(ny), 'New Year: transitions on transform / opacity only');
ok(/pointer-events:none/.test(base) && /d\.hidden/.test(base) && /prefers-reduced-motion/.test(base), 'shared part: takes no taps, stops in the background, knows "reduce motion"');
ok(/prefers-reduced-motion:no-preference\)\{[^}]*view-transition/.test(ny), 'New Year page change: not for "reduce motion"');
for (const f of readdirSync('holiday')) ok(readFileSync('holiday/' + f).length < 40000, 'holiday/' + f + ' stays small');
console.log(`holiday: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
