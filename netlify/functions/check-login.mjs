import { authorized, notSetUp, FAIL } from './_auth.mjs';
import { limited, wrongPassword, readJson, reply, tooMany, gatePost } from './_guard.mjs';
// The editor's sign-in box asks here before it opens (the save and upload functions check again on every call).
// siteguard: 10 wrong passwords per IP per 15 minutes (shared count), 30 tries of any kind, 4 KB body, own pages only.
export default async (req) => {
  const stop = await gatePost(req); if (stop) return stop;
  if (await limited(req, 'login-any', 30, 15 * 60e3, { memoryOnly: true })) return tooMany(req, 15);
  if (await limited(req, ...FAIL, { count: false })) return reply(req, { error: 'Too many tries — wait 15 minutes' }, 429);
  const { body, error } = await readJson(req, 4096);
  if (error) return reply(req, { error: 'Bad request' }, error === 'too large' ? 413 : 400);
  if (notSetUp()) return reply(req, { error: 'Editing is off until ADMIN_PASSWORD is set in Netlify (Site configuration → Environment variables)' }, 503);
  if (!authorized(body.email, body.password)) { await wrongPassword(req, FAIL); return reply(req, { error: 'Wrong email or password' }, 401); }
  return reply(req, { ok: true });
};
