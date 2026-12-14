// siteguard — the review door for the website's blocklist (blocks last until an Admin reviews them).
// Meant for the CRM's Admin → Security list (server-to-server), or an Admin by hand.
//   Auth: header x-guard-key = GUARD_ADMIN_KEY (Netlify env var on this site, also set on the CRM — keep it secret),
//         or { email, password } in a POST body (the website editor's sign-in).
//   GET  (key)                         → { ok, blocks:[{ key, since, reason, path, ua, pair }], incidents:[…today and yesterday] }
//   POST { act:"list" }                → the same
//   POST { act:"unblock", key }        → removes that block and its pair (IP + fingerprint); live within 5 minutes
//   POST { act:"incidents", day }      → that day's incident log (YYYY-MM-DD)
import { timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { authorized, FAIL } from './_auth.mjs';
import { readJson, reply, preflight, wrongPassword, limited, isBlocked, blockedReply } from './_guard.mjs';

function keyOk(req) {
  const want = String(process.env.GUARD_ADMIN_KEY || ''), got = String(req.headers.get('x-guard-key') || '');
  const a = Buffer.from(want), b = Buffer.from(got);
  return want.length >= 24 && a.length === b.length && timingSafeEqual(a, b);
}
async function day(store, d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) ? ((await store.get('incidents-' + d, { type: 'json' })) || []) : []; }
async function list(store) {
  const { blobs } = await store.list({ prefix: 'block-' });
  const blocks = [];
  for (const b of blobs.slice(0, 500)) { const v = await store.get(b.key, { type: 'json' }); if (v) blocks.push(Object.assign({ key: b.key }, v)); }
  const t = new Date(), y = new Date(Date.now() - 864e5);
  return { ok: true, blocks, incidents: (await day(store, y.toISOString().slice(0, 10))).concat(await day(store, t.toISOString().slice(0, 10))) };
}
export default async (req) => {
  if (req.method === 'OPTIONS') return preflight(req);
  const store = getStore('grayco-guard');
  const byKey = keyOk(req);
  if (!byKey && await isBlocked(req)) return blockedReply(req);
  if (req.method === 'GET') return byKey ? reply(req, await list(store)) : reply(req, { error: 'Not allowed' }, 401);
  if (req.method !== 'POST') return reply(req, { error: 'GET or POST' }, 405);
  if (!byKey && await limited(req, ...FAIL, { count: false })) return reply(req, { error: 'Too many tries — wait 15 minutes' }, 429);
  const { body, error } = await readJson(req, 4096);
  if (error) return reply(req, { error: 'Bad request' }, 400);
  if (!byKey && !authorized(body.email, body.password)) { await wrongPassword(req, FAIL); return reply(req, { error: 'Wrong email or password' }, 401); }
  if (body.act === 'unblock') {
    const k = String(body.key || '');
    if (!/^block-(ip|fp)-[0-9a-f]{24}$/.test(k)) return reply(req, { error: 'Bad key' }, 400);
    const v = await store.get(k, { type: 'json' });
    for (const x of (v && Array.isArray(v.pair) ? v.pair : [k])) if (/^block-(ip|fp)-[0-9a-f]{24}$/.test(x)) await store.delete(x);
    return reply(req, { ok: true, unblocked: (v && v.pair) || [k] });
  }
  if (body.act === 'incidents') return reply(req, { ok: true, incidents: await day(store, String(body.day || '')) });
  return reply(req, await list(store));
};
