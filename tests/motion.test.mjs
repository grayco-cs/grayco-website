// node tests/motion.test.mjs — the motion code: index.html carries landing/motion.mjs word for word, nothing is hidden
// without the head script, and only cheap properties are animated. (The landing pages get it through template.mjs.)
import { readFileSync } from 'node:fs';
import { CORE_HEAD, CORE_CSS, CORE_JS, LAND_CSS } from '../landing/motion.mjs';
const html = readFileSync('index.html', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const between = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b); return i < 0 || j < 0 ? null : html.slice(i + a.length, j); };
ok(between('/*gc-motion-head*/', '/*gc-motion-head-end*/') === CORE_HEAD, 'index.html head script = CORE_HEAD');
ok(between('/*gc-motion-css*/', '/*gc-motion-css-end*/') === CORE_CSS, 'index.html css = CORE_CSS');
ok(between('/*gc-motion-js*/', '/*gc-motion-js-end*/') === CORE_JS, 'index.html script = CORE_JS');
ok(html.indexOf('/*gc-motion-head*/') < html.indexOf('</head>'), 'the head script is in <head>');
ok(/<\/script>\n<i id="gc-end" hidden><\/i>\n<\/body>/.test(html), 'the end mark follows the page script');
// nothing starts hidden unless the script said motion is on (class gc-m / gc-first)
const mine = CORE_CSS + LAND_CSS + (between('/*gc-motion-css-end*/', '</style>') || '');
const rules = mine.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
for (const m of rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const sel = m[1].trim(), body = m[2];
  if (/opacity:0(?![.\d])|visibility:hidden|clip-path:inset\(0 0 100%/.test(body)) ok(/\.gc-m|\.gc-first|aria-expanded/.test(sel), 'hidden without the motion class: ' + sel); }
// only transform, opacity, clip-path (and the tick's stroke) move
for (const m of mine.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)) for (const p of m[2].matchAll(/([a-z-]+)\s*:/g))
  ok(['transform', 'opacity', 'clip-path', 'transform-origin', 'stroke-dashoffset'].includes(p[1]), 'keyframes ' + m[1] + ' animates ' + p[1]);
ok(/prefers-reduced-motion: reduce\)'\)\.matches\)return;\s*h\.classList\.add\('gc-m'\)/.test(CORE_HEAD), 'reduce motion: the motion class is never set');
// a tap during a page change must count (the browser gives it to <html>, so "Call now" did nothing for 0.7 s after every page change)
ok(/pointerdown[\s\S]{0,80}skipTransition\(\)/.test(CORE_JS) && /elementFromPoint/.test(CORE_JS), 'a tap while the page changes ends the change and is passed on');
ok(/pagereveal[\s\S]{0,80}gcVT\(e\.viewTransition\)/.test(CORE_JS) && /startViewTransition\(fn\); gcVT\(t\)/.test(html), 'every page change is covered by it');
ok(!/setInterval|requestAnimationFrame/.test(CORE_JS), 'no timers that run for ever in the shared part');
// the landing pages carry it
const { render } = await import('../landing/template.mjs'); const { buildCtx } = await import('../landing/ctx.mjs');
const { all, ctx } = buildCtx(html, { pages: {}, version: '' }); const page = render(all.find(p => p.slug === 'water-damage-restoration'), ctx);
ok(page.includes(CORE_HEAD) && page.includes(CORE_JS) && page.includes('id="gc-end"'), 'landing page carries the motion code');
ok(page.indexOf(CORE_HEAD) < page.indexOf('</head>'), 'landing: head script in <head>');
console.log(`motion: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
