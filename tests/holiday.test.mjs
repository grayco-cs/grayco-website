// node tests/holiday.test.mjs — holidays: a normal day loads and changes nothing; on a holiday the colors and the banner
// are there before the first paint; index.html carries landing/holiday-head.mjs word for word; the day's file only moves
// transform, opacity and clip-path; the CRM's switches (off, words, dates) keep working.
// The days and times below are Memphis days and times (the countdown is to midnight in Memphis), so the test keeps the
// Memphis clock itself; on a machine with another clock six countdown checks used to fail by the hours between the two.
process.env.TZ = 'America/Chicago';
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
ok(HOL_HEAD.length < 7600, 'the head lines stay small (' + HOL_HEAD.length + ')');

/* a page that is only a head: run the lines on a given day and see what they did */
function visit(dateStr, opt = {}) {
  const store = () => { const m = new Map(Object.entries(opt.store || {})); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; };
  const made = [], el = tag => ({ tag, style: { setProperty(){} }, attrs: {}, kids: [], setAttribute(k, v){ this.attrs[k] = v; }, appendChild(c){ this.kids.push(c); c.parentNode = this; made.includes(c) || made.push(c); return c; },
    insertBefore(c){ this.kids.unshift(c); c.parentNode = this; return c; }, remove(){ if (this.parentNode) { this.parentNode.kids = this.parentNode.kids.filter(x => x !== this); this.parentNode = null; } } });
  const html = el('html'); html.removeAttribute = k => { delete html.attrs[k]; }; html.classList = { add(){}, remove(){}, contains(){ return false; } };
  const head = el('head'), body = opt.noBody ? null : el('body'); if (body) body.firstChild = null;
  const doc = { documentElement: html, head, body, createElement: el, createTextNode: t => ({ text: t }) };
  const RealDate = Date; let fixed = new RealDate(opt.at || dateStr + 'T' + (opt.time || '10:00:00'));
  class D extends RealDate { constructor(...a){ if (a.length) super(...a); else super(fixed.getTime()); } static now(){ return fixed.getTime(); } }
  const win = { matchMedia: () => ({ matches: !!opt.calm }), localStorage: store(), sessionStorage: store(), addEventListener(){ win.asked = true; }, __GC_SPA__: opt.spa ? 1 : 0, location: { search: opt.search || '' } };
  new Function('window', 'document', 'Date', 'localStorage', 'sessionStorage', 'location', 'URLSearchParams', 'MutationObserver', HOL_HEAD)(win, doc, D, win.localStorage, win.sessionStorage, win.location, URLSearchParams, class { observe(){} disconnect(){} });
  return { win, html, head, body, clock: iso => { fixed = new RealDate(iso); }, style2: () => head.kids.some(k => k.tag === 'style'), scripts: head.kids.filter(k => k.tag === 'script').map(k => k.src), style: (head.kids.find(k => k.tag === 'style') || {}).textContent || '', banner: body && body.kids.find(k => k.attrs && k.id === 'gcHoliday') };
}
// a normal day: nothing set, nothing loaded
let v = visit('2027-03-10');
ok(!v.html.attrs['data-holiday'] && !v.scripts.length && !v.style && !v.body.kids.length, 'normal day: no colors, no banner, no files');
v = visit('2027-01-04'); ok(!v.html.attrs['data-holiday'] && !v.scripts.length, 'January 4: New Year is over by itself');
// New Year: December 28 to January 2, colors + banner at once, two small files, never render-blocking
const cd = b => b && b.kids[0].id === 'gcHolC' ? String(b.kids[0].innerHTML).replace(/<[^>]+>/g, '') : null;
for (const day of ['2026-12-28', '2026-12-31', '2027-01-01', '2027-01-03']) { v = visit(day);
  ok(v.html.attrs['data-holiday'] === 'newyear', day + ' is New Year');
  ok(/--ink:#0C1030/.test(v.style) && /\.callbar a:first-child/.test(v.style) && /#gcHoliday\{/.test(v.style), day + ': colors, call bar and banner styled in the head');
  ok(v.banner && (day < '2027' ? /^2027 starts in (\d\dd)?\d\dh\d\dm\d\ds$/ : /^Happy New Year 2027$/).test(cd(v.banner)) && v.banner.kids.length === 2 && v.banner.kids[1].attrs['aria-label'] === 'Close', day + ': banner with the countdown and a close button (' + cd(v.banner) + ')');
  ok(v.scripts.join() === '/holiday.js,/holiday/newyear.js' && head_async(v), day + ': loads the shared part and its own file, not blocking'); }
function head_async(v){ return v.head.kids.filter(k => k.tag === 'script').every(k => k.async === false); }   /* inserted by script = never blocks the page; false keeps their order */
// the countdown is to midnight January 1 in Memphis, wherever the visitor is; the year comes from the calendar
v = visit('2026-12-28', { time: '10:00:00' }); ok(cd(v.banner) === '2027 starts in 03d14h00m00s', 'December 28, 10 AM Memphis: ' + cd(v.banner));
v = visit('2026-12-31', { time: '23:59:50' }); ok(cd(v.banner) === '2027 starts in 00h00m10s', 'ten seconds before: ' + cd(v.banner));
v = visit('2027-01-01', { time: '00:00:00' }); ok(cd(v.banner) === 'Happy New Year 2027', 'midnight: ' + cd(v.banner));
v = visit('2027-12-30', { time: '12:00:00' }); ok(/^2028 starts in 01d12h/.test(cd(v.banner)), 'a year later it says 2028 by itself: ' + cd(v.banner));
ok(v.win.GCHoliday.ny()[0] === 2028 && v.win.GCHoliday.ny()[1] === 36 * 3600, 'seconds left, for the day\'s file');
v = visit('2026-12-30', { calm: true }); ok(/^2027 starts in 01d14h00m$/.test(cd(v.banner)), '"reduce motion": no seconds, changes once a minute: ' + cd(v.banner));
// the owner's rule for every day: 3 days before (the eve counts as the first day where there is one), normal again 2 days after
for (const [k, first, lastDay] of [['newyear', '2026-12-28', '2027-01-03'], ['newyear', '2027-12-28', '2028-01-02'], ['christmas', '2027-12-21', '2027-12-26'], ['july4', '2027-07-01', '2027-07-05'], ['halloween', '2027-10-28', '2027-11-01'],
  ['veterans', '2027-11-08', '2027-11-12'], ['thanksgiving', '2027-11-22', '2027-11-26'], ['memorial', '2027-05-28', '2027-06-01'], ['labor', '2027-09-03', '2027-09-07']]) {
  const step = (s, n) => { const t = new Date(s + 'T12:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  ok(visit(first).html.attrs['data-holiday'] === k && !visit(step(first, -1)).html.attrs['data-holiday'], k + ' starts ' + first);
  ok(visit(lastDay).html.attrs['data-holiday'] === k && !visit(step(lastDay, 1)).html.attrs['data-holiday'], k + ': last day ' + lastDay + ', normal the day after'); }
// the other days keep working, from the classic file
for (const [day, k] of [['2027-05-31', 'memorial'], ['2027-07-04', 'july4'], ['2027-09-06', 'labor'], ['2027-10-31', 'halloween'], ['2027-11-11', 'veterans'], ['2027-11-25', 'thanksgiving'], ['2027-12-25', 'christmas']]) {
  v = visit(day); ok(v.html.attrs['data-holiday'] === k && v.scripts[1] === '/holiday/classic.js', day + ' is ' + k); }
// the day is the day in Memphis for everyone: Los Angeles, Tokyo or a phone set to the wrong zone
for (const tz of ['America/Los_Angeles', 'Asia/Tokyo', 'America/Chicago']) { const was = process.env.TZ; process.env.TZ = tz;
  const at = iso => { const v = visit('2026-12-28', { at: iso }); return v.html.attrs['data-holiday'] || ''; };
  ok(at('2026-12-27T23:59:00-06:00') === '' && at('2026-12-28T00:01:00-06:00') === 'newyear' && at('2027-01-03T23:59:00-06:00') === 'newyear' && at('2027-01-04T00:01:00-06:00') === '', tz + ': December 28 to January 2 in Memphis time');
  if (was === undefined) delete process.env.TZ; else process.env.TZ = was; }
// a page left open goes back to normal by itself when the days are over
v = visit('2027-01-03', { at: '2027-01-03T23:59:58-06:00' }); v.win.GCHoliday.tick(); ok(v.html.attrs['data-holiday'] === 'newyear', 'still New Year two seconds before the end');
v.clock('2027-01-04T00:00:01-06:00'); v.win.GCHoliday.tick(); ok(!v.html.attrs['data-holiday'] && !v.body.kids.length && !v.style2(), 'open page, January 4: colors and banner gone');
ok(/if \(G\.active\(\) !== 'newyear'\)/.test(readFileSync('holiday/newyear.js', 'utf8')) && /if \(!d\.hidden\) G\.tick\(\)/.test(readFileSync('holiday.js', 'utf8')), 'the day\'s own work ends too; a page that wakes up looks at the calendar');
// the home page's first drawing (built-in words, before the CRM's are read) must not wipe the switches remembered from the last visit
ok((html.match(/GCHoliday\.apply\(/g) || []).length === 1 && /if \(data && data\.hero\)[^]{0,420}GCHoliday\.apply\(data\.holidays \|\| null\)/.test(html), 'home page passes the CRM switches on only when they were really read');
// the CRM's switches, remembered from the last visit, count before the first paint
const mem = o => ({ store: { gc_hol: JSON.stringify({ t: Date.parse('2026-12-30T09:30:00'), o }) } });
v = visit('2026-12-30', mem({ newyearOff: true })); ok(!v.html.attrs['data-holiday'] && !v.scripts.length, 'turned off in the CRM: off from the first paint');
v = visit('2026-12-30', mem({ newyearBanner: 'See you in the new year' })); ok(/^2027 starts in/.test(cd(v.banner)) && v.banner.kids[1].text === 'See you in the new year' && v.banner.kids.length === 3, 'words from the CRM stand beside the countdown, not instead of it');
v = visit('2027-12-24', mem({ christmasBanner: 'Closed December 25' })); ok(v.banner.kids[0].text === 'Closed December 25', 'the other days: banner words from the CRM as before');
v = visit('2027-12-25'); ok(v.banner.kids[0].text === 'Merry Christmas from all of us at GrayCo!', 'the other days: the usual words');
v = visit('2026-12-29', { store: { gc_hol: JSON.stringify({ t: 1, o: { newyearStart: '', newyearEnd: '', christmasOff: false, newyearBanner: '' } }) } }); ok(v.html.attrs['data-holiday'] === 'newyear' && /^2027 starts in/.test(cd(v.banner)), 'switches remembered from before this change still work');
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
for (const [n, s] of [['holiday.js', base], ['holiday/newyear.js', ny], ['holiday/fireworks.js', readFileSync('holiday/fireworks.js', 'utf8')], ['head', HOL_HEAD]]) {
  ok(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(s), n + ': nothing from another site');
  ok(!/Audio|\.play\(|setInterval/.test(s), n + ': no sound, no timer that runs for ever'); }
ok(!/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(ny), 'New Year: drawn, no emoji');
for (const m of ny.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const p of m[2].matchAll(/([a-z-]+)\s*:/g))
  ok(['transform', 'opacity', 'clip-path'].includes(p[1]), 'keyframes ' + m[1] + ' animates ' + p[1]);
ok(/transition:(opacity|transform)[^;}]*/.test(ny) && !/transition:(?!opacity|transform)/.test(ny), 'New Year: transitions on transform / opacity only');
ok(/api\.fall\(/.test(ny) && /fall: function/.test(base) && /#gcFall\{[^}]*pointer-events:none/.test(base), 'the gentle pass over the whole page is the shared one and takes no taps');
ok(/pointer-events:none/.test(base) && /d\.hidden/.test(base) && /prefers-reduced-motion/.test(base), 'shared part: takes no taps, stops in the background, knows "reduce motion"');
ok(/prefers-reduced-motion:no-preference\)\{[^}]*view-transition/.test(ny), 'New Year page change: not for "reduce motion"');
ok(/again\(api\)/.test(base) && /def\.banner\(d\.getElementById\('gcHoliday'\), api\)/.test(base), 'shared part: a short welcome on the next pages and a place for the day\'s own control in the banner');
ok(/#nyCount\{[^}]*pointer-events:none/.test(ny) && /\.ny-sky\{[^}]*pointer-events:none/.test(ny), 'New Year: the count and the sky take no taps');
for (const f of readdirSync('holiday')) ok(readFileSync('holiday/' + f).length < 40000, 'holiday/' + f + ' stays small');
console.log(`holiday: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
