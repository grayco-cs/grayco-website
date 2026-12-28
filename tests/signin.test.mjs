// node tests/signin.test.mjs — the page editor's sign-in: made-up password, a store in memory, nothing outside is called.
process.env.ADMIN_PASSWORD = 'made-up-password-for-tests'; process.env.ADMIN_EMAILS = 'helper@agency.test'; delete process.env.SITE_EDIT_KEY; delete process.env.URL;
const G = await import('../netlify/functions/_guard.mjs'), A = await import('../netlify/functions/_auth.mjs');
const login = (await import('../netlify/functions/check-login.mjs')).default, save = (await import('../netlify/functions/save-content.mjs')).default;
const upload = (await import('../netlify/functions/upload-media.mjs')).default, admin = (await import('../netlify/functions/guard-admin.mjs')).default;
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
/* a store that answers at different speeds, like the real one */
let K = new Map(), down = false; const nap = () => new Promise(r => setTimeout(r, Math.random() * 12));
G._setTries({ list: async ({ prefix }) => { await nap(); if (down) throw new Error('down'); return { blobs: [...K.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; }, set: async (k, v) => { await nap(); K.set(k, v); }, delete: async k => { await nap(); K.delete(k); } });
G._noWait(); console.log = (l => (...a) => { if (!/^siteguard/.test(String(a[0]))) l(...a); })(console.log);
const H = { origin: 'https://grayco-cs.com', 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/131' };
const req = (fn, body, o = {}) => new Request('https://grayco-cs.com/.netlify/functions/' + fn, { method: 'POST', body: JSON.stringify(body), headers: Object.assign({}, H, { 'x-nf-client-connection-ip': o.ip || '10.0.0.1' }, o.cookie ? { cookie: o.cookie } : {}, o.headers || {}) });
const ME = 'sam@grayco-cs.com', PW = process.env.ADMIN_PASSWORD, st = async r => (await r).status;
const sign = async (email, password, o) => { const r = await A.signIn(req('check-login', {}, o), { email, password }); return r.ok ? 200 : r.stop.status; };
const jar = r => r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');

// 1 the right password sets a cookie scripts cannot read; the cookie, not the password, opens save and upload
let r = await login(req('check-login', { email: ' Sam@GrayCo-CS.com ', password: PW })); const set = r.headers.getSetCookie(), C = jar(r);
ok(r.status === 200 && set.length === 2 && set.every(c => /^__Host-/.test(c) && /; HttpOnly; Secure; SameSite=Strict$/.test(c) && /Path=\//.test(c)), 'cookies: HttpOnly, Secure, SameSite=Strict');
ok(!set.join().includes(PW) && !(await r.clone().text()).includes(PW), 'the password is not in the answer'); ok(K.size === 0, 'a right password does not use up a try');
ok(A.sessionOf(req('save-content', {}, { cookie: C })) === ME, 'the cookie is the person');
const store503 = await save(req('save-content', { content: { hero: {} } }, { cookie: C })).then(x => x.status, () => 'store'); ok(store503 === 'store', 'save gets past the sign-in with the cookie (then needs the real store)');
ok(await st(save(req('save-content', { content: { hero: {} } }))) === 401, 'save without a sign-in'); ok((await (await save(req('save-content', { content: { hero: {} } }))).json()).signin === true, 'and the page is told to sign in');
ok(await st(upload(req('upload-media', { type: 'image/png', data: 'AAAA' }))) === 401, 'upload without a sign-in'); ok(await st(upload(req('upload-media', { type: 'image/svg+xml', data: 'AAAA' }, { cookie: C }))) === 400, 'upload with the cookie: type still checked');
ok(await save(req('save-content', { email: ME, password: PW, content: { hero: {} } }, { ip: '10.0.0.7' })).then(x => x.status, () => 'store') === 'store', 'a page left open from before (sends the password) still saves');
ok(await st(save(req('save-content', { email: ME, password: 'nope', content: { hero: {} } }, { ip: '10.0.0.8' }))) === 401, 'and a wrong one is refused');
// 2 cookies that must not work
const [edit] = C.split('; '), dev = C.split('; ')[1], tok = edit.split('=')[1];
const seen = c => A.sessionOf(req('save-content', {}, { cookie: c }));
ok(seen('__Host-gc_edit=' + tok.slice(0, -2) + 'AA') === '' && seen('__Host-gc_edit=x' + tok) === '' && seen('__Host-gc_edit=') === '', 'changed cookies');
ok(seen(dev.replace('gc_dev', 'gc_edit')) === '', 'the "seen before" cookie is not a sign-in');
ok(A.sessionOf(req('save-content', {}, { cookie: C, headers: { origin: 'https://crm.grayco-cs.com' } })) === '' && A.sessionOf(req('save-content', {}, { cookie: C, headers: { origin: 'https://evil.test' } })) === '', 'only from our own pages');
const nw = Date.now; Date.now = () => nw() + 12.1 * 3600e3; ok(seen(C) === '', 'over after 12 hours'); Date.now = nw; ok(seen(C) === ME, 'and fine before');
r = await login(req('check-login', { email: 'helper@agency.test', password: PW }, { ip: '10.0.0.2' })); const HC = jar(r); ok(A.sessionOf(req('x', {}, { cookie: HC })) === 'helper@agency.test', 'an address from ADMIN_EMAILS');
process.env.ADMIN_EMAILS = ''; ok(A.sessionOf(req('x', {}, { cookie: HC })) === '', 'taken off the list: out at once'); process.env.ADMIN_EMAILS = 'helper@agency.test';
process.env.ADMIN_PASSWORD = 'another-made-up-password'; ok(seen(C) === '', 'a new password ends every sign-in'); process.env.ADMIN_PASSWORD = PW;
r = await login(req('check-login', { act: 'out' }, { cookie: C })); ok(/__Host-gc_edit=; .*Max-Age=0/.test(r.headers.getSetCookie()[0]), 'sign out clears it');
// 3 one connection: 10 wrong, then stopped, also with the right one; at the same moment too
K.clear(); let a = []; for (let i = 0; i < 14; i++) a.push(await sign(ME, 'guess' + i, { ip: '10.1.0.1' })); ok(a.slice(0, 10).every(s => s === 401) && a.slice(10).every(s => s === 429), 'one after another: ' + a);
ok(await sign(ME, PW, { ip: '10.1.0.1' }) === 429, 'the right one waits too'); ok(await sign(ME, PW, { ip: '10.1.0.2' }) === 200, 'another connection does not');
K.clear(); a = await Promise.all(Array.from({ length: 200 }, (_, i) => sign(ME, 'guess' + i, { ip: '10.1.0.3' }))); ok(a.filter(s => s === 401).length <= 10, '200 at the same moment: ' + a.filter(s => s === 401).length + ' were looked at');
// 4 many connections: 60, then 5 a minute; whoever signed in here before is not held up, and has 10 tries of their own
K.clear(); a = []; for (let i = 0; i < 100; i++) a.push(await sign(ME, 'g' + i, { ip: '10.2.' + i + '.1' })); ok(a.filter(s => s === 401).length === 60, '100 connections, one each: ' + a.filter(s => s === 401).length + ' were looked at');
ok(await sign(ME, PW, { ip: '10.3.0.1', cookie: C }) === 200, 'a browser that signed in before gets in during that');
Date.now = () => nw() + 61e3; a = []; for (let i = 0; i < 9; i++) a.push(await sign(ME, 'h' + i, { ip: '10.4.' + i + '.1' })); ok(a.filter(s => s === 401).length === 5, 'a minute later 5 more: ' + a);
Date.now = () => nw() + 122e3; ok(await sign(ME, PW, { ip: '10.4.99.1' }) === 200, 'never locked: a new browser with the right password gets a turn'); 
a = []; for (let i = 0; i < 12; i++) a.push(await sign(ME, 'k' + i, { ip: '10.5.' + i + '.1', cookie: C })); ok(a.filter(s => s === 401).length === 10, 'that browser itself: 10');
Date.now = () => nw() + 20 * 60e3; ok(await sign(ME, 'x', { ip: '10.1.0.3' }) === 401, 'after 15 minutes it is open again'); for (let i = 0; i < 6; i++) await sign(ME, PW, { ip: '10.9.0.' + i }); ok(K.size === 2, 'old notes are cleared away, ' + K.size + ' left'); Date.now = nw;
K.clear(); a = await Promise.all(Array.from({ length: 200 }, (_, i) => sign(ME, 'g' + i, { ip: '10.6.' + i + '.1' }))); ok(a.filter(s => s === 401).length <= 60, '200 connections at the same moment: ' + a.filter(s => s === 401).length);
// 5 the count cannot be reached: no password is looked at
K.clear(); down = true; const ce = console.error; console.error = () => {}; ok(await sign(ME, PW, { ip: '10.7.0.1' }) === 503, 'no count, no try'); console.error = ce; down = false;
// 6 same answer and about the same work for every wrong guess
ok(!A.authorized('sam@other.test', PW) && !A.authorized(ME, '') && !A.authorized(ME, undefined) && !A.authorized(ME, PW + ' ') && A.authorized(ME, PW), 'authorized');
const t = (e, p) => { const s = process.hrtime.bigint(); for (let i = 0; i < 200; i++) A.authorized(e, p); return Number(process.hrtime.bigint() - s) / 2e5; }, T = [1e9, 1e9, 1e9];   /* in turns, the best of each: a busy computer does not count */
for (let k = 0; k < 120; k++) ['x', 'm' + PW.slice(1) + 'x', PW].forEach((g, i) => { const v = t(ME, g); if (k > 9 && v < T[i]) T[i] = v; });
ok(Math.max(...T) / Math.min(...T) < 1.8, 'time per check (ms/1000): ' + T.map(x => x.toFixed(3)));
ok(await st(admin(new Request('https://grayco-cs.com/.netlify/functions/guard-admin', { headers: { 'x-nf-client-connection-ip': '10.8.0.1' } })).catch(() => ({ status: 'store' }))) !== 200, 'the blocklist is not open');
// 7 links that would run code
const L = G.safeLinks({ hero: { h1: 'Data: 12 jobs' }, news: [{ link: 'javascript:x' }, { link: ' Java\tScript:x' }, { link: '\u0001vbscript:x' }, { link: 'data:text/html,x' }, { link: 'https://a.test/?javascript:1' }, { link: '/news' }, { link: 'tel:9015850944' }, { image: 'data:image/png;base64,AA' }], n: 5, z: null, b: true });
ok(JSON.stringify(L) === JSON.stringify({ hero: { h1: 'Data: 12 jobs' }, news: [{ link: '' }, { link: '' }, { link: '' }, { link: '' }, { link: 'https://a.test/?javascript:1' }, { link: '/news' }, { link: 'tel:9015850944' }, { image: 'data:image/png;base64,AA' }], n: 5, z: null, b: true }), 'safeLinks ' + JSON.stringify(L));
const html = readFileSync('index.html', 'utf8'), page = Function('return ' + html.match(/const safeLinks = (v => [\s\S]*?: v);\n/)[1].replace(/safeLinks/g, 'F').replace(/^/, '(function(){const F=') + ';return F})()')(); ok(JSON.stringify(page({ a: ['javascript:x', '/ok', 'data:text/html,x'] })) === '{"a":["","/ok",""]}', 'the page does the same');
ok(!/password: ?pass\}\)\)|c\.password,/.test(html), 'the page never keeps or re-sends the password');
// 8 headers
const toml = readFileSync('netlify.toml', 'utf8'), csp = toml.match(/Content-Security-Policy = "([^"]+)"/)[1];
ok(/max-age=63072000"/.test(toml) && !/preload"/.test(toml), 'https for two years, this site only, no preload'); ok(/frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp) && /form-action 'self';/.test(csp) && !/unsafe-eval/.test(csp), 'content policy');
ok(!/script-src[^;]* (https:|\*)( |;)/.test(csp), 'no open script source'); ok(/frame-ancestors 'none'/.test(G.SEC['content-security-policy']) && !/includeSubDomains/.test(G.SEC['strict-transport-security']), 'function answers carry their own');
const sec = readFileSync('security.txt', 'utf8'), ex = Date.parse(sec.match(/^Expires: (.+)$/m)[1]); ok(/^Contact: mailto:office@grayco-cs\.com$/m.test(sec) && ex > Date.now() && ex < Date.now() + 366 * 864e5, 'security.txt');
for (const f of ['package-lock.json', 'node_modules/*', 'netlify/*', 'tests/*', 'README.md']) ok(toml.includes('from = "/' + f + '"'), '404: ' + f);
console.log(`signin: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
