import { getStore } from '@netlify/blobs';
import { authorized, notSetUp, FAIL } from './_auth.mjs';
import { limited, wrongPassword, readJson, reply, tooMany, gatePost } from './_guard.mjs';
// siteguard: own pages only, 1 MB body cap, 60 saves per IP per hour, wrong passwords share the sign-in limit.
const MAX = 1024 * 1024;
export default async (req) => {
  const stop = await gatePost(req); if (stop) return stop;
  if (await limited(req, ...FAIL, { count: false })) return reply(req, { error: 'Too many tries — wait 15 minutes' }, 429);
  if (await limited(req, 'save', 60, 3600e3)) return tooMany(req, 60);
  const { body, error } = await readJson(req, MAX + 4096);
  if (error) return reply(req, { error: error === 'too large' ? 'The site content is over 1 MB — use photo links instead of pasted images' : 'Bad request' }, error === 'too large' ? 413 : 400);
  if (notSetUp()) return reply(req, { error: 'Editing is off until ADMIN_PASSWORD is set in Netlify (Site configuration → Environment variables)' }, 503);
  if (!authorized(body.email, body.password)) { await wrongPassword(req, FAIL); return reply(req, { error: 'Wrong email or password' }, 401); }
  const c = body.content;
  if (!c || typeof c !== 'object' || Array.isArray(c) || !c.hero || typeof c.hero !== 'object') return reply(req, { error: 'Missing content' }, 400);
  const store = getStore('grayco-site');
  const prev = await store.get('content');
  if (prev) await store.set('content-backup-' + new Date().toISOString().slice(0, 10), prev);
  await store.setJSON('content', c);
  return reply(req, { ok: true });
};
