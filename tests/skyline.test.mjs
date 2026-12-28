// node tests/skyline.test.mjs — the Memphis line (landing/skyline.mjs): it is on every page's top and in every footer,
// it is one empty piece hidden from screen readers, it only moves when motion is welcome, and a holiday never shows the
// city twice.
import { readFileSync } from 'node:fs';
import { SKY_TAG, SKY_CSS, SKY_JS, SKY_SVG } from '../landing/skyline.mjs';
import { CORE_CSS, CORE_JS } from '../landing/motion.mjs';
const html = readFileSync('index.html', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const count = (s, a) => s.split(a).length - 1;
ok(CORE_CSS.includes(SKY_CSS) && CORE_JS.includes(SKY_JS), 'the shared motion code carries the line');
ok(html.includes(SKY_CSS) && html.includes(SKY_JS), 'index.html carries it word for word');
ok(/sky\(\);/.test(CORE_JS.split('w.gcScan=')[1] || ''), 'a part of the page that is written again is found again');
// where it stands
const heroes = count(html, '<div class="page-hero">');
ok(heroes >= 8 && count(html, SKY_TAG + '</div>\n') >= heroes, 'every page top has it (' + heroes + ')');
ok(html.includes(SKY_TAG + '<ul class="tr2 rise2">'), 'home page: on the rule under the top');
ok(/alt="GrayCo Construction Services"><\/a><div class="gc-sky"/.test(html), 'footer: beside the wordmark');
const { render, renderFaq, renderWork } = await import('../landing/template.mjs'); const { buildCtx } = await import('../landing/ctx.mjs');
const { all, ctx } = buildCtx(html, { pages: {}, version: '' });
for (const slug of ['water-damage-restoration', 'bartlett']) { const page = render(all.find(p => p.slug === slug), ctx);
  ok(count(page, SKY_TAG) === 2 && page.includes(SKY_TAG + '</footer>') && /<\/form><\/div><div class="gc-sky"/.test(page), slug + ': top and footer'); }
for (const f of [renderFaq, renderWork]) { const page = f(ctx); ok(count(page, SKY_TAG) === 2, 'the other built pages: top and footer'); }
// one empty piece: no words (search text and counting stay as they are), nothing to tap, nothing read aloud
ok(SKY_TAG === '<div class="gc-sky" aria-hidden="true"><i></i></div>', 'the piece is empty and hidden from screen readers');
ok(/\.gc-sky\{[^}]*pointer-events:none/.test(SKY_CSS), 'it takes no taps');
ok(!/<text|<image|href|http:\/\/(?!www\.w3\.org)|https:/.test(SKY_SVG) && SKY_SVG.length < 1500, 'the drawing: lines only, nothing from elsewhere (' + SKY_SVG.length + ' bytes)');
ok(SKY_CSS.length < 5600 && SKY_JS.length < 700, 'small (' + SKY_CSS.length + ' + ' + SKY_JS.length + ')');
// motion only with class gc-m (never set for "reduce motion"); stops out of sight and in a background tab
const rules = SKY_CSS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
for (const m of rules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/animation:(?!none)/.test(m[2])) ok(/\.gc-m/.test(m[1]), 'moves without the motion class: ' + m[1].trim());
ok(/\.gc-m:not\(\.gc-bg\) \.gc-sky\.sk-on>i::after\{animation:sk-glide 1[01]s/.test(SKY_CSS), 'the light: only in sight (sk-on), only in front (no gc-bg), every 10 to 11 seconds');
ok(/toggle\('sk-on',e\.isIntersecting\)/.test(SKY_JS) && /toggle\('gc-bg',d\.hidden\)/.test(SKY_JS) && !/setInterval|setTimeout|requestAnimationFrame/.test(SKY_JS), 'no timers: the browser says when it is in sight');
for (const m of SKY_CSS.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)) for (const p of m[2].matchAll(/([a-z-]+)\s*:/g))
  ok(['transform', 'opacity', 'clip-path'].includes(p[1]), 'keyframes ' + m[1] + ' animates ' + p[1]);
// colors: the place's own; a holiday recolors
ok(/--sk:var\(--sky,var\(--hHi,rgba\(246,245,241,\.6\)\)\)/.test(SKY_CSS) && /\.page-hero>\.gc-sky\{[^}]*--sk:var\(--sky-l,var\(--ink\)\)/.test(SKY_CSS), 'normal days: paper white on dark, ink on paper');
// a holiday never shows the city twice: New Year either draws its own (then the shared line stays away) or says it uses the shared one
ok(SKY_CSS.includes('html[data-holiday=newyear]:not(.gc-sky1) .gc-sky{display:none}'), 'the shared line waits for New Year to say it draws none');
const ny = readFileSync('holiday/newyear.js', 'utf8'), own = /tr2::before\{content|main>\.hero::after\{content/.test(ny), uses = /classList\.add\('gc-sky1'\)/.test(ny);
ok(own !== uses, 'holiday/newyear.js: its own drawing or the shared line, not both (own ' + own + ', shared ' + uses + ')');
console.log(`skyline: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
