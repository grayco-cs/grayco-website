// Shared protection for the website's own functions (siteguard): per-IP rate limits, body-size caps, CORS limited to
// GrayCo's own addresses. Every function imports what it needs from here.
//
// Rate limits: counted in Netlify Blobs (store "grayco-guard", so every function copy sees the same count) for the
// sign-in / save / upload doors, and in memory for the cheap read-only ones. If Blobs cannot be reached the in-memory
// count still applies — the site never goes down because the counter did.
//
// Netlify → Site configuration → Environment variables (optional):
//   SITE_ORIGINS   extra addresses allowed to call these functions from a browser, comma list
//                  (grayco-cs.com, www.grayco-cs.com and this site's own Netlify addresses are always allowed).
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const BASE_ORIGINS = ['https://grayco-cs.com', 'https://www.grayco-cs.com'];

export function ipOf(req) {
  const h = req.headers;
  return String(h.get('x-nf-client-connection-ip') || (h.get('x-forwarded-for') || '').split(',')[0] || 'unknown').trim().slice(0, 64);
}

/* ── CORS: only GrayCo's own pages may read the answers from a browser ── */
export function allowedOrigins() {
  return BASE_ORIGINS.concat(String(process.env.SITE_ORIGINS || '').split(','), [process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL])
    .map(o => String(o || '').trim().replace(/\/$/, '')).filter(o => /^https:\/\//.test(o));
}
export function originOk(req) {
  const o = String(req.headers.get('origin') || '').replace(/\/$/, '');
  return !o || allowedOrigins().includes(o);       // no Origin header = same-site navigation, a server, or curl (rate limits still apply)
}
export function corsHeaders(req) {
  const o = String(req.headers.get('origin') || '').replace(/\/$/, '');
  if (!o || !allowedOrigins().includes(o)) return { vary: 'Origin' };
  return { 'access-control-allow-origin': o, vary: 'Origin', 'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type', 'access-control-max-age': '600' };
}
/* the only photo/video types upload-media takes and media serves inline (never SVG/HTML: they can run script) */
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime'];
export const SEC = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY',
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
  'content-security-policy': "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; sandbox" };   /* netlify.toml's headers do not reach function answers */

export function reply(req, body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status,
    headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, SEC, corsHeaders(req), extra) });
}
export const preflight = req => new Response(null, { status: originOk(req) ? 204 : 403, headers: Object.assign({}, SEC, corsHeaders(req)) });

/* ── body: read at most `max` bytes, parse JSON; never trust Content-Length alone ── */
export async function readJson(req, max) {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > max) return { error: 'too large' };
  let text;
  try { text = await req.text(); } catch { return { error: 'bad' }; }
  if (Buffer.byteLength(text) > max) return { error: 'too large' };
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? { body: v } : { error: 'bad' }; } catch { return { error: 'bad' }; }
}

/* ── rate limits ── */
const MEM = new Map();   // key → [times]
function memHit(key, max, windowMs, count = true) {
  const now = Date.now(), list = (MEM.get(key) || []).filter(t => now - t < windowMs);
  const over = list.length >= max;
  if (!over && count) list.push(now);
  MEM.set(key, list);
  if (MEM.size > 5000) MEM.delete(MEM.keys().next().value);
  return over;
}
const keyOf = (ip, bucket) => bucket + '-' + createHash('sha256').update(ip).digest('hex').slice(0, 24);   // no raw IPs stored

/* true = over the limit → a plain 429 for the rest of the window (no block: real customers on a shared mobile or
   office connection can trip a limit). memoryOnly for cheap reads. count:false = check without counting (count failures with hit()) */
export async function limited(req, bucket, max, windowMs, { memoryOnly = false, count = true } = {}) {
  const key = keyOf(ipOf(req), bucket);
  if (memHit(key, max, windowMs, count)) return true;
  if (memoryOnly) return false;
  try {
    const store = getStore('grayco-guard'), now = Date.now();
    const list = ((await store.get(key, { type: 'json' })) || []).filter(t => typeof t === 'number' && now - t < windowMs);
    if (list.length >= max) return true;
    if (count) { list.push(now); await store.setJSON(key, list.slice(-max)); }
  } catch (e) { /* Blobs unreachable: the in-memory count above still applies */ }
  return false;
}

/* ── password tries: a place is taken BEFORE the password is looked at, so many tries at the same moment cannot slip past ──
   Each try is its own small note (try-<who>/<time>-<random>): written first, then counted, so the 11th note always sees 10
   others. A right password takes its note away again. Two counts, both over 15 minutes:
     · 10 for one connection — or for one browser that has signed in before (dev), so nobody else can use its tries up
     · 60 for the whole site: after that, browsers that never signed in here share 5 tries a minute. It slows down, never locks.
   If the notes cannot be reached no password is checked (saving needs the same store, so nothing is lost by waiting). */
const TRY = { win: 15 * 60e3, one: 10, all: 60, slow: 5 };
let TRIES = null;
export function _setTries(x) { TRIES = x; }   /* tests */
async function tries(fn) {
  const go = s => Promise.race([fn(s), new Promise((_, no) => setTimeout(no, 6000, new Error('slow store')).unref?.())]);
  if (TRIES) return go(TRIES);
  try { return await go(getStore({ name: 'grayco-guard', consistency: 'strong' })); }
  catch (e) { if (!/consisten|uncachedEdgeURL/i.test(String(e && e.name + e.message))) throw e; return go(getStore('grayco-guard')); }
}
export async function claimTry(req, dev = '') {
  const one = (dev ? keyOf(dev, 'try-dev') : keyOf(ipOf(req), 'try-ip')) + '/', all = 'try-all/', now = Date.now();
  const me = now + '-' + createHash('sha256').update(ipOf(req) + Math.random() + process.hrtime.bigint()).digest('hex').slice(0, 16);
  const notes = [one + me, all + me + '~' + one.slice(0, -1)];   /* the site-wide note names its twin, so both can be cleared later */
  const wait = mins => ({ stop: reply(req, { error: 'Too many tries — wait ' + mins + (mins === 1 ? ' minute' : ' minutes') }, 429, { 'retry-after': String(mins * 60) }) });
  const old = [], count = async p => {
    const t = (await tries(s => s.list({ prefix: p }))).blobs.map(b => b.key), at = k => Number(k.slice(p.length).split('-')[0]);
    t.forEach(k => { if (now - at(k) > TRY.win) { old.push(k); const [t0, who] = k.slice(p.length).split('~'); if (who) old.push(who + '/' + t0); } });
    const live = t.filter(k => now - at(k) <= TRY.win);
    return { n: live.length, lastMinute: live.filter(k => now - at(k) < 60e3).length };
  };
  const full = async mine => {
    const [a, b] = await Promise.all([count(one), count(all)]);
    if (a.n - mine >= TRY.one) return 15;
    return !dev && b.n - mine >= TRY.all && b.lastMinute - mine >= TRY.slow ? 1 : (full.n = a.n, 0);
  };
  const drop = keys => Promise.all(keys.map(k => tries(s => s.delete(k)).catch(() => {})));
  try {
    let over = await full(0); if (over) return wait(over);
    await Promise.all(notes.map(k => tries(s => s.set(k, '1'))));
    over = await full(1);
    if (over) { await drop(notes); return wait(over); }
    if (old.length) await drop([...new Set(old)].slice(0, 40));
    return { n: full.n, release: () => drop(notes) };
  } catch (e) { console.error('sign-in count:', String(e && e.message || e).slice(0, 120)); return { stop: reply(req, { error: 'Could not check that right now — try again in a minute' }, 503) }; }
}

/* ── the blocklist: a block lasts FOR GOOD until an Admin reviews it (owner rule) ──
   Only clear abuse blocks (thresholds far above anything one person filling a form or browsing can reach):
     · a script / headless browser posting to the sign-in, save or upload doors
     · 20 wrong passwords from one address in an hour
     · a read flood: 10× a door's per-minute limit (1,200 page-content reads a minute, …)
   Kept per IP and per fingerprint (the IP's /24 network + browser + language), so hopping to a neighbouring
   address from the same machine stays blocked on the sign-in / save / upload doors. Stored in Netlify Blobs "grayco-guard" as block-ip-<hash> /
   block-fp-<hash> = { since, reason, path, ua, kind } (IPs are hashed). Every function copy reloads the list every
   5 minutes. Review / unblock: GET|POST /.netlify/functions/guard-admin (see that file) — the CRM's Admin → Security
   list calls it server-to-server; an unblock takes effect within 5 minutes. Nobody is alerted in real time: each
   block also goes to the incident log for the 7 AM digest. */
let LIST = new Set(), LIST_AT = 0;
async function blocklist(fresh) {
  if (!fresh && Date.now() - LIST_AT < 5 * 60e3) return LIST;
  try {
    const { blobs } = await getStore('grayco-guard').list({ prefix: 'block-' });
    LIST = new Set(blobs.map(b => b.key)); LIST_AT = Date.now();
  } catch (e) { LIST_AT = Date.now() - 4 * 60e3; /* try again in a minute; the in-memory list still applies */ }
  return LIST;
}
function fingerprint(req) {
  const ip = ipOf(req), net = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip.split('.').slice(0, 3).join('.');
  const h = req.headers;
  return [net, h.get('user-agent') || '', h.get('accept-language') || '', h.get('sec-ch-ua') || ''].join('|');
}
const blockKeys = req => [keyOf(ipOf(req), 'block-ip'), keyOf(fingerprint(req), 'block-fp')];

/* ipOnly: the public read doors check the exact address only — a fingerprint match there could catch a customer on the
   same mobile network with the same phone model, so fingerprints only guard the sign-in / save / upload doors */
export async function isBlocked(req, { fresh = false, ipOnly = false } = {}) {
  const set = await blocklist(fresh);
  return blockKeys(req).slice(0, ipOnly ? 1 : 2).some(k => set.has(k));
}
export async function block(req, reason) {
  const rec = { since: new Date().toISOString(), reason, kind: 'permanent until an Admin reviews', path: new URL(req.url).pathname.slice(0, 80),
    ua: String(req.headers.get('user-agent') || '').slice(0, 120) };
  const keys = blockKeys(req);
  keys.forEach(k => LIST.add(k));
  try { const store = getStore('grayco-guard'); for (const k of keys) await store.setJSON(k, Object.assign({ key: k, pair: keys }, rec)); } catch (e) {}
  await incident(req, { kind: 'block', reason });
}
/* a wrong password: the answer comes a little later each time (up to 3 seconds) and, at 20 in an hour, a block until an Admin reviews */
export async function wrongPassword(req, n = 1) {
  await new Promise(r => setTimeout(r, Math.min(3000, 300 * n) * SLOW));
  if (await limited(req, 'login-fail-hour', 20, 3600e3)) await block(req, '20 wrong passwords in an hour');
}
let SLOW = 1; export function _noWait() { SLOW = 0; }   /* tests */
export const blockedReply = req => reply(req, { error: 'This connection is blocked. If you are a customer, please call (901) 585-0944.' }, 403);

/* ── incident log, for the CRM's 7 AM digest (claude/mailguard). No real-time alerts.
   Written to Netlify Blobs "grayco-guard" → incidents-YYYY-MM-DD (newest 500 per day; IPs hashed, no form contents).
   If GUARD_REPORT_URL is set (the CRM endpoint the digest branch defines), each incident is also posted there,
   with header x-guard-key: GUARD_REPORT_KEY. Until then they wait in Blobs for that wiring. */
export async function incident(req, info) {
  const rec = Object.assign({ at: new Date().toISOString(), site: 'grayco-cs.com', path: new URL(req.url).pathname.slice(0, 80),
    ip: keyOf(ipOf(req), 'ip'), ua: String(req.headers.get('user-agent') || '').slice(0, 120) }, info);
  console.log('siteguard', JSON.stringify(rec));
  try {
    const store = getStore('grayco-guard'), key = 'incidents-' + rec.at.slice(0, 10);
    const list = (await store.get(key, { type: 'json' })) || [];
    list.push(rec); await store.setJSON(key, list.slice(-500));
  } catch (e) {}
  const url = String(process.env.GUARD_REPORT_URL || '').trim();
  if (/^https:\/\//.test(url)) {
    try { await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-guard-key': String(process.env.GUARD_REPORT_KEY || '') },
      body: JSON.stringify(rec), signal: AbortSignal.timeout(2500) }); } catch (e) {}
  }
}

/* ── obvious bots / scripts / headless browsers (sign-in, save and upload doors) ── */
const BOT_UA = /^$|curl|wget|python|httpie|aiohttp|go-http|okhttp|java\/|libwww|perl|ruby|php|node-fetch|undici|axios|got \(|scrapy|httpclient|postman|insomnia|headless|phantom|puppeteer|playwright|selenium|webdriver|crawler|spider|bot\b|gptbot|claudebot|ccbot|bytespider|petalbot|semrush|ahrefs|mj12/i;
export const isBot = req => BOT_UA.test(String(req.headers.get('user-agent') || '').trim());

/* one call at the top of each POST door: preflight, method, blocklist, origin, bot, content type. Returns a Response to stop, or null. */
export async function gatePost(req) {
  if (req.method === 'OPTIONS') return preflight(req);
  if (req.method !== 'POST') return reply(req, { error: 'POST only' }, 405);
  if (await isBlocked(req)) return blockedReply(req);
  if (isBot(req)) { await block(req, 'script or headless browser on ' + new URL(req.url).pathname.split('/').pop()); return blockedReply(req); }
  if (!originOk(req)) { await incident(req, { kind: 'reject', reason: 'origin', origin: String(req.headers.get('origin') || '').slice(0, 80) }); return reply(req, { error: 'Not allowed' }, 403); }
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return reply(req, { error: 'Bad request' }, 415);
  return null;
}
/* the same for the read-only doors (counts in memory, so a flood costs no storage). Over max/minute → 429; over 10× → blocked. */
export async function gateGet(req, bucket, max) {
  if (await isBlocked(req, { ipOnly: true })) return blockedReply(req);
  if (await limited(req, 'flood-' + bucket, max * 10, 60e3, { memoryOnly: true })) { await block(req, 'flood on ' + bucket); return blockedReply(req); }
  if (await limited(req, bucket, max, 60e3, { memoryOnly: true })) return tooMany(req, 1);
  return null;
}

/* saved words and links: an address that would run code (javascript:, vbscript:, a page inside data:) becomes empty */
export function safeLinks(v) {
  if (typeof v === 'string') return /^(java|vb|live)script:|^data:(text|application|image\/svg)/i.test(v.replace(/[\u0000-\u0020\u007f-\u00a0\u200b-\u200f\u2028\u2029\ufeff]/g, '')) ? '' : v;
  if (Array.isArray(v)) return v.map(safeLinks);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, safeLinks(x)]));
  return v;
}

export const tooMany = (req, mins) => reply(req, { error: 'Too many requests — please wait ' + mins + (mins === 1 ? ' minute' : ' minutes') + ' and try again.' }, 429, { 'retry-after': String(mins * 60) });
