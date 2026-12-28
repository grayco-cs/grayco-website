// node tests/fireworks.test.mjs — the New Year fireworks (holiday/fireworks.js), run on a page that is only a sheet and a
// clock stepped by hand: the shows play and end by themselves in their time, a shell is hundreds of sparks, a press makes
// a show step back in about half a second and typing at once, the count and midnight join, nothing draws in the
// background, and the same shows run as fine lines where the graphics chip is missing.
import { readFileSync } from 'node:fs';
const src = readFileSync('holiday/fireworks.js', 'utf8'), ny = readFileSync('holiday/newyear.js', 'utf8'), base = readFileSync('holiday.js', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
function page(o = {}) {
  let vt = 0, rafs = [], timers = [], id = 0; const st = { strokes: 0, veils: 0, draws: 0, done: [] };
  const fn = () => () => ({}), glp = new Proxy({}, { get: (t, k) => k === 'getProgramParameter' ? () => true : k === 'getParameter' ? () => [1, 64] : k === 'drawArrays' ? () => { if (st.boom) throw new Error('boom'); st.draws++; } : typeof k === 'string' && /^[A-Z_0-9]+$/.test(k) ? 1 : fn() });
  const c2 = { setTransform(){}, clearRect(){}, fillRect(){ if (/rgba/.test(this.fillStyle || '')) st.veils++; }, beginPath(){}, moveTo(){}, lineTo(){}, stroke(){ st.strokes++; }, fillText(){}, measureText: s => ({ width: s.length * 56 }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }) };
  const canvas = () => ({ style: {}, setAttribute(k, v){ this[k] = v; }, addEventListener(n, f){ st['c_' + n] = f; }, remove(){ this.gone = true; }, getContext: t => t === '2d' ? c2 : o.nogl ? null : glp });
  const doc = { hidden: false, body: { appendChild(n){ st.sheet = n; } }, createElement: canvas, querySelector: () => null, addEventListener(n, f){ if (n === 'visibilitychange') st.vis = f; } };
  const win = { innerWidth: o.w || 390, innerHeight: o.h || 844, devicePixelRatio: 3, scrollY: 0, addEventListener(){}, GCHoliday: { ny: () => [2027, o.secs || 300000] },
    IntersectionObserver: class { constructor(f){ st.io = f; } observe(){} disconnect(){} } };
  globalThis.IntersectionObserver = win.IntersectionObserver;
  const perf = { now: () => vt }, D = class extends Date { static now(){ return 17e11 + vt; } };
  new Function('window', 'document', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'navigator', 'getComputedStyle', 'Date', src)(win, doc, perf,
    f => { rafs.push([++id, f]); return id; }, i => { rafs = rafs.filter(r => r[0] !== i); }, (f, ms) => { timers.push([++id, vt + ms, f]); return id; }, i => { timers = timers.filter(t => t[0] !== i); }, { hardwareConcurrency: 6 }, () => ({ fontFamily: 'sans-serif' }), D);
  const run = s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) { vt += 1000 / 30; const due = timers.filter(t => t[1] <= vt); timers = timers.filter(t => t[1] > vt); due.forEach(t => t[2]()); const r = rafs; rafs = []; r.forEach(x => x[1](vt)); } };
  return { fw: win.GCHoliday.fw, st, run, doc, done: n => st.done.push([n, vt / 1000]), t: () => vt / 1000, pending: () => rafs.length };
}
// the opening show, on a phone with the graphics chip
let p = page(); ok(p.fw && p.fw.run('open', p.done) === true && p.fw.on() === 'open', 'the opening show starts');
ok(p.st.sheet && /pointer-events:none/.test(p.st.sheet.style.cssText) && p.st.sheet['aria-hidden'] === 'true', 'its sheet takes no taps and is hidden from screen readers');
p.run(1); const one = p.fw.live(); ok(one >= 400 && one < 3000, 'the first shell with its rocket is hundreds of sparks on a phone (' + one + ')');
ok(!p.fw.lite() && p.st.draws > 30, 'drawn by the graphics chip');
p.run(11); ok(p.fw.on() === 'open' && !p.st.done.length, 'still playing at 12 seconds'); const all = p.fw.live();
p.run(5.5); ok(p.st.done.length === 1 && p.st.done[0][0] === 'open' && p.st.done[0][1] > 13 && p.st.done[0][1] < 17.5, 'the night lifts at about 13 seconds and the last gold sparks are gone by 17 (' + JSON.stringify(p.st.done) + ')');
ok(all >= 8000, 'the whole show is thousands of sparks (' + all + ')'); ok(p.fw.on() === '' && p.st.sheet.style.display === 'none' && !p.pending(), 'then the sheet is put away and nothing keeps drawing');
// a computer: more sparks per shell
p = page({ w: 1440, h: 900 }); p.fw.run('open', p.done); p.run(1); ok(p.fw.live() > one * 1.4, 'a computer screen gets more sparks per shell (' + p.fw.live() + ')');
// stepping back: a press about half a second, typing at once; a second show cannot start over a running one
p = page(); p.fw.run('open', p.done); p.run(4); ok(p.fw.run('again') === false, 'one show at a time'); p.fw.back(false); p.run(.3); ok(p.fw.on() === 'open', 'a press: it fades, not cut off');
p.run(.5); ok(p.fw.on() === '' && p.st.done.length === 1 && p.st.sheet.style.display === 'none', 'and is gone within a second');
p = page(); p.fw.run('open', p.done); p.run(4); p.fw.back(true); p.run(.2); ok(p.fw.on() === '' && p.st.done.length === 1, 'typing: gone at once');
// the short welcome, January 1, midnight
p = page(); p.fw.run('again', p.done); p.run(7); ok(p.st.done.length === 1 && p.st.done[0][1] > 4 && p.st.done[0][1] < 7, 'the short welcome is about five seconds (' + JSON.stringify(p.st.done) + ')');
p = page({ secs: -3600 }); p.fw.run('jan1', p.done); p.run(1.5); const before = p.fw.live(); p.run(2.4); ok(p.fw.live() - before > 1200, 'January 1: the year is drawn by more than a thousand sparks (' + (p.fw.live() - before) + ')');
p.run(12.5); ok(p.st.done.length === 1, 'and that show ends by itself');
p = page({ secs: 5 }); for (let s = 5; s > 0; s--) { p.fw.count(s); p.run(1); } ok(p.fw.on() === 'count', 'the last seconds: the night stays for the count');
ok(p.fw.night(p.done) === true && p.fw.on() === 'night', 'midnight takes over from the count without a break'); p.run(30); ok(p.fw.on() === 'night', 'still going at 30 seconds');
p.run(13.5); ok(p.st.done.length === 1 && p.st.done[0][0] === 'night' && p.st.done[0][1] < 49, 'over by itself after about forty seconds (' + JSON.stringify(p.st.done) + ')');
// nothing is drawn in the background; a long time away ends the show
p = page(); p.fw.run('open', p.done); p.run(3); p.doc.hidden = true; p.st.vis(); const d0 = p.st.draws; p.run(2); ok(p.st.draws === d0 && !p.pending(), 'page in the background: nothing is drawn');
p.doc.hidden = false; p.st.vis(); ok(p.fw.on() === '' && p.st.done.length === 1, 'back after a while: the show is over, the page is clear');
// it can never stay stuck over the page: an error inside, the graphics chip taken away, New Year turned off
p = page(); p.fw.run('open', p.done); p.run(4); p.st.boom = true; p.run(.1); ok(p.st.sheet.gone && p.st.sheet.style.display === 'none' && p.fw.on() === '' && p.st.done.length === 1 && !p.pending(), 'an error while drawing: the sheet is gone at once');
p.st.boom = false; ok(p.fw.run('open', p.done) === true && !p.st.sheet.gone, 'and the next show gets a new sheet'); p.run(3); p.st.c_webglcontextlost({ preventDefault(){} }); ok(p.st.sheet.gone && p.fw.on() === '' && !p.pending(), 'the graphics chip is taken away: the page is clear at once');
p.fw.run('open', p.done); p.run(1); p.st.c_webglcontextlost({ preventDefault(){} }); ok(p.fw.run('open', p.done) === false, 'after the third time there are no more shows');
p = page(); p.fw.sky({}, true, false); p.st.io([{ isIntersecting: true }]); let up = 0; for (let i = 0; i < 40; i++) { p.run(.1); up = Math.max(up, p.fw.live()); } ok(up > 100, 'the sky of December 31: shells by themselves'); p.fw.stop(); p.run(4); ok(p.st.sheet.gone && !p.pending(), 'New Year turned off while the page is open: everything ends');
// a press on the sky
p = page(); p.fw.tap(200, 300); p.run(.2); ok(p.fw.live() > 400 && p.st.sheet.style.display === 'block' && p.fw.on() === '', 'a press on the sky: a shell right there (' + p.fw.live() + ')'); p.run(6); ok(p.st.sheet.style.display === 'none', 'which burns out and the sheet goes');
// without the graphics chip: fine lines, fewer sparks, the same timing
p = page({ nogl: true }); p.fw.run('open', p.done); p.run(3); ok(p.fw.lite() && p.st.strokes > 500 && p.st.veils > 20 && p.fw.live() > 100 && p.fw.live() < one, 'no graphics chip: fine lines, fewer sparks (' + p.fw.live() + ')');
p.run(14.5); ok(p.st.done.length === 1, 'and the same ending');
// the rules, read from the files
ok(!/https?:\/\/|Audio|setInterval|\.play\(/.test(src) && !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(src), 'fireworks: nothing from another site, no sound, no endless timer, no emoji');
ok(/amp \/ \(1 \+ n\)/.test(src) && /al=clamp\([^;]*,0\.,\.93\)/.test(src), 'burst light is thinned when shells come quickly and the night is never a full black-out');
ok(/level\(lvl \+ 1\)/.test(src) && /deviceMemory/.test(src), 'a slow phone gets a lighter sheet and fewer sparks');
ok(/d\.readyState === 'complete'\) go\(\); else w\.addEventListener\('load', go\)/.test(ny) && !/fireworks/.test(base) && !/fireworks/.test(readFileSync('landing/holiday-head.mjs', 'utf8')) && !/fireworks/.test(readFileSync('index.html', 'utf8')), 'the fireworks file is asked for only after the page has loaded, and only by the New Year file');
ok(/function play\(name, ok, after\)\{ if \(calm/.test(ny) && /banner: function\(b, api\)\{ if \(!b \|\| api\.calm/.test(ny), '"reduce motion": no show and no control');
ok(/<span>Light the fireworks<\/span>/.test(ny) && /createElement\('button'\)/.test(ny), '"Light the fireworks" is a real button with its words');
ok(/CTL = 'a,button,input,select,textarea,label,summary,\[role=button\]'/.test(ny) && /hero\.contains\(t\) \|\| t\.closest\(CTL\)\) return/.test(ny), 'a press on a link, button or field never opens a shell');
ok(/\/\^\\\/\(water\|fire\|mold\)-\/\.test\(w\.location\.pathname\)/.test(ny) && /play\('again', mine\); return/.test(ny), 'water, fire and mold pages get the short welcome, not the long show');
ok(src.length < 40000, 'the file stays small (' + src.length + ')');
console.log(`fireworks: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
