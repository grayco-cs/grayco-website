// Shared sign-in check for the GrayCo site admin (the gear button on the website).
// Netlify → Site configuration → Environment variables:
//   ADMIN_PASSWORD  required. Without it nobody can save — there is no built-in default password.
//   ADMIN_EMAILS    optional comma list of outside addresses that may sign in too, e.g. the marketing agency:
//                   malcolm@adventuresmedia.com,amy@adventuresmedia.com
//   ADMIN_DOMAIN    optional, defaults to grayco-cs.com (anyone with an address there may sign in).
// How a sign-in works: the password is sent once, to check-login. The answer sets a signed cookie (12 hours) that page scripts
// cannot read; save-content and upload-media look at that cookie, never at a stored password. The e-mail is checked against the
// lists above on every call, and a new ADMIN_PASSWORD ends every sign-in at once.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { claimTry, wrongPassword, reply, originOk } from './_guard.mjs';

/* the same time for every guess: both sides become 32 bytes first, so neither the letters nor the length show */
const ONCE = randomBytes(32), mac = (k, v) => createHmac('sha256', k).update(String(v)).digest();
const same = (a, b) => timingSafeEqual(mac(ONCE, a), mac(ONCE, b));
export function allowedEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e)) return false;
  const domain = (process.env.ADMIN_DOMAIN || 'grayco-cs.com').toLowerCase();
  const extra = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  return e.endsWith('@' + domain) || extra.includes(e);
}
export function authorized(email, password) {
  const pass = process.env.ADMIN_PASSWORD || '';
  const who = allowedEmail(email), right = same(typeof password === 'string' ? password : '', pass);   /* both, always */
  return !!pass && who && right;
}
export const notSetUp = () => !process.env.ADMIN_PASSWORD;
export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
export const isWeak = () => String(process.env.ADMIN_PASSWORD || '').length < 16;

/* ── the signed cookies: gc_edit = who is signed in (12 hours), gc_dev = this browser has signed in before (180 days) ── */
const HOURS = 12, DAYS = 180;
let KEY = null, KEY_OF = '';
function key() {
  const from = JSON.stringify([process.env.ADMIN_PASSWORD || '', process.env.SITE_EDIT_KEY || '']);
  if (from !== KEY_OF) { KEY = scryptSync(from, 'grayco-site-editor-1', 32); KEY_OF = from; }
  return KEY;
}
function seal(kind, value, ms) { const t = Buffer.from(JSON.stringify([kind, value, Date.now() + ms])).toString('base64url'); return t + '.' + mac(key(), t).toString('base64url'); }
function open(kind, token) {
  const m = /^([\w-]{10,600})\.([\w-]{43})$/.exec(String(token || '')); if (!m || notSetUp()) return '';
  if (!same(m[2], mac(key(), m[1]).toString('base64url'))) return '';
  try { const v = JSON.parse(Buffer.from(m[1], 'base64url')); return v[0] === kind && Date.now() < v[2] ? String(v[1]) : ''; } catch (e) { return ''; }
}
const cookie = (req, n) => (new RegExp('(?:^|;\\s*)__Host-' + n + '=([\\w.-]+)').exec(req.headers.get('cookie') || '') || [])[1] || '';
const setCookie = (n, v, secs) => `__Host-${n}=${v}; Path=/; Max-Age=${secs}; HttpOnly; Secure; SameSite=Strict`;
export const signOutCookie = () => setCookie('gc_edit', '', 0);

/* the e-mail of the person signed in on this browser, or ''. Only for calls from our own pages (the browser always says where from) */
export function sessionOf(req) {
  if (!req.headers.get('origin') || !originOk(req)) return '';
  const e = open('edit', cookie(req, 'gc_edit'));
  return allowedEmail(e) ? e : '';
}

/* One door for a password, used by check-login, save-content, upload-media and guard-admin.
   → { ok, email, cookies } or { stop: Response }. Every try takes a place in the count BEFORE the password is looked at. */
export async function signIn(req, body) {
  if (notSetUp()) return { stop: reply(req, { error: 'Editing is off until ADMIN_PASSWORD is set in Netlify (Site configuration → Environment variables)' }, 503) };
  const dev = open('dev', cookie(req, 'gc_dev'));
  const t = await claimTry(req, dev);
  if (t.stop) return t;
  if (!authorized(body.email, body.password)) {
    await wrongPassword(req, t.n);
    return { stop: reply(req, { error: 'Wrong email or password' }, 401) };
  }
  await t.release();
  const email = String(body.email).trim().toLowerCase(), h = new Headers();
  h.append('set-cookie', setCookie('gc_edit', seal('edit', email, HOURS * 3600e3), HOURS * 3600));
  h.append('set-cookie', setCookie('gc_dev', seal('dev', dev || randomBytes(12).toString('hex'), DAYS * 864e5), DAYS * 86400));
  return { ok: true, email, cookies: h };
}
/* save and upload: the cookie; a page left open from before still sends the password, which counts like a sign-in */
export async function editorOf(req, body) {
  const email = sessionOf(req);
  if (email) return { ok: true, email };
  if (typeof body.password === 'string' && body.password) return signIn(req, body);
  return { stop: reply(req, { error: 'Please sign in again — your changes are still here.', signin: true }, 401) };
}
