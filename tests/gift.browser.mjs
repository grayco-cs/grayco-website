// NODE_PATH=<playwright> node tests/gift.browser.mjs <built site> [pictures folder] — the New Year greeting ($100, sign up) as a visitor meets it.
import { createRequire } from 'node:module'; import { readFileSync, existsSync, statSync } from 'node:fs'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.NODE_PATH ? join(process.env.NODE_PATH, 'playwright') : 'playwright');
const D = process.argv[2], OUT = process.argv[3]; let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x === undefined ? '' : ' — ' + x)); if (!c) bad++; };
const R = [...readFileSync(D + '/netlify.toml', 'utf8').matchAll(/\[\[redirects\]\]\s+from = "([^"]+)"\s+to = "([^"]+)"\s+status = 200/g)].map(m => [m[1], m[2]]).concat(readFileSync(D + '/_redirects', 'utf8').split('\n').filter(l => /^\//.test(l)).map(l => l.split(/\s+/)));
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', svg: 'image/svg+xml', json: 'application/json' };
const b = await chromium.launch();
async function visitor(now, o = {}) {
  const c = await b.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' }, o)), sent = [], errs = [];
  await c.addInitScript(t => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); const d = t - Date.now(), D0 = Date; window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(D0.now() + d); } static now() { return D0.now() + d; } }; }, Date.parse(now));
  await c.route('**/*', async r => { const u = new URL(r.request().url());
    if (u.host === 'crm.grayco-cs.com') { const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (r.request().method() === 'POST') { sent.push(JSON.parse(r.request().postData())); return r.fulfill({ headers: h, json: { ok: true, kind: 'referral', member: { code: 'R-AB12CD', link: 'https://grayco-cs.com/?ref=R-AB12CD#referrals', name: 'Rosa Demo' } } }); }
      return r.fulfill({ headers: h, json: u.searchParams.has('form') ? { ok: true, token: 't1' } : {} }); }
    if (/fonts\.(googleapis|gstatic)/.test(u.host)) return r.continue();
    if (u.host !== 'grayco-cs.com') return r.abort();
    if (/^\/\.netlify/.test(u.pathname)) return r.fulfill({ json: {} });
    let p = u.pathname, h = R.find(x => x[0] === p); if (h) p = h[1]; let f = D + p; if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: M[f.split('.').pop()] || 'text/plain' }) : r.fulfill({ status: 404, body: '' }); });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return { c, p, sent, errs };
}
const W = 'https://grayco-cs.com', shot = async (p, n) => OUT && p.screenshot({ path: OUT + '/' + n + '.png' }), up = p => p.waitForSelector('#gcGift', { timeout: 15000 }).then(() => true, () => false);
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const T = {
  desk: async () => { const v = await visitor('2026-12-31T20:30:00Z'), p = v.p; await p.goto(W + '/', { waitUntil: 'load' }); ok('desk: the greeting comes on the first page', await up(p)); await p.waitForTimeout(5200); await shot(p, 'desk');
    ok('desk: the fireworks still play behind it', await p.evaluate(() => document.documentElement.classList.contains('ny-show')));
    await p.fill('#gcGift [name=name]', 'Rosa Demo'); await p.fill('#gcGift [name=phone]', '901'); await p.fill('#gcGift [name=email]', 'rosa@example.com'); await p.click('#gcGift button[type=submit]');
    ok('desk: a short number is asked for again', /10-digit/.test(await p.textContent('.gg-msg'))); await p.fill('#gcGift [name=phone]', '901-555-0142'); await p.click('#gcGift button[type=submit]');
    await p.waitForSelector('.gg-ok', { timeout: 12000 }).catch(() => {}); const s = v.sent[0] || {}; ok('desk: the sign-up reaches the CRM as a member', v.sent.length === 1 && s.type === 'referral' && s.token === 't1' && /New Year/.test(s.how_know), JSON.stringify(Object.keys(s)));
    ok('desk: it says the $100 is saved and the code', /\$100/.test(await p.textContent('.gg-ok')) && /R-AB12CD/.test(await p.textContent('.gg-ok'))); await shot(p, 'desk_done'); await p.click('.gg-x');
    await p.goto(W + '/services', { waitUntil: 'load' }); await p.waitForTimeout(5500); ok('desk: not again on the next page', !(await p.$('#gcGift'))); ok('desk: no script errors', !v.errs.length, v.errs.join('|')); await v.c.close(); },
  phone: async () => { const v = await visitor('2027-01-04T02:00:00Z', phone), p = v.p; await p.goto(W + '/', { waitUntil: 'load' }); ok('phone, Sunday January 3, 8 PM: the greeting comes', await up(p)); await p.waitForTimeout(5000); await shot(p, 'phone');
    ok('phone: nothing is wider than the screen', await p.evaluate(() => { const g = document.querySelector('#gcGift .gg').getBoundingClientRect(); return g.left >= 0 && g.right <= innerWidth; })); await p.tap('.gg-x'); ok('phone: the X closes it', !(await p.$('#gcGift')));
    await p.evaluate(() => document.querySelector('a[href="/news"]').click()); await p.waitForTimeout(5500); ok('phone: closed stays closed while they click around', !(await p.$('#gcGift')));
    await p.goto(W + '/news', { waitUntil: 'load' }); const card = await p.textContent('#newsGrid .news-card'); ok('phone: the story is first in the news', /In 2027, send us a friend/.test(card)); await p.evaluate(() => document.querySelector('#newsGrid').scrollIntoView()); await p.waitForTimeout(1800); await shot(p, 'phone_news'); ok('phone: no script errors', !v.errs.length, v.errs.join('|')); await v.c.close(); },
  small: async () => { const v = await visitor('2026-12-31T20:30:00Z', { viewport: { width: 360, height: 600 }, isMobile: true, hasTouch: true }), p = v.p; await p.goto(W + R[R.length - 1][0], { waitUntil: 'load' }); ok('small phone, a service page: it comes too', await up(p)); await p.waitForTimeout(4500); await shot(p, 'small');
    ok('small phone: the X is on the screen', await p.evaluate(() => { const r = document.querySelector('.gg-x').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })); await v.c.close(); },
  form: async () => { const v = await visitor('2026-12-31T20:30:00Z'), p = v.p; await p.goto(W + '/contact', { waitUntil: 'domcontentloaded' }); await p.fill('form[name=contact] [name=name]', 'Rosa Demo'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(7000); ok('a form they are filling in is never covered', !(await p.$('#gcGift'))); await v.c.close(); },
  story: async () => { const v = await visitor('2026-12-31T20:30:00Z'), p = v.p; await p.goto(W + '/posts/2027/', { waitUntil: 'load' }); await p.waitForTimeout(8500); ok('story: the $100 and the form, no pop-up', await p.isVisible('[data-gift]') && await p.isVisible('#box form') && !(await p.$('#gcGift'))); if (OUT) await p.screenshot({ path: OUT + '/story.png', fullPage: true });
    ok('story: no script errors', !v.errs.length, v.errs.join('|')); await v.c.close(); const w = await visitor('2026-12-31T20:30:00Z', phone); await w.p.goto(W + '/posts/2027/', { waitUntil: 'load' }); await w.p.waitForTimeout(6500); if (OUT) await w.p.screenshot({ path: OUT + '/story_phone.png', fullPage: true }); ok('story, phone: nothing sticks out', await w.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await w.c.close(); },
  after: async () => { const v = await visitor('2027-01-04T07:00:00Z'), p = v.p; await p.goto(W + '/', { waitUntil: 'load' }); await p.waitForTimeout(6500); ok('January 4: no greeting', !(await p.$('#gcGift'))); await p.goto(W + '/posts/2027/', { waitUntil: 'load' }); ok('January 4: the story stays without the $100 gift, joining still works', !(await p.isVisible('[data-gift]')) && /Join free/.test(await p.textContent('#box'))); await v.c.close(); }
};
await Promise.all(Object.keys(T).map(k => T[k]().catch(e => ok(k + ': finished', false, e.message.split('\n')[0]))));
await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
