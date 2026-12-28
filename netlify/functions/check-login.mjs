import { signIn, signOutCookie, isWeak } from './_auth.mjs';
import { limited, readJson, reply, tooMany, gatePost } from './_guard.mjs';
// The editor's sign-in box. A right password sets the 12-hour cookie that save-content and upload-media look at ({ act: "out" } clears it).
// siteguard: the password count is in _guard.mjs (claimTry); 30 calls of any kind per IP per 15 minutes, 4 KB body, own pages only.
export default async (req) => {
  const stop = await gatePost(req); if (stop) return stop;
  if (await limited(req, 'login-any', 30, 15 * 60e3, { memoryOnly: true })) return tooMany(req, 15);
  const { body, error } = await readJson(req, 4096);
  if (error) return reply(req, { error: 'Bad request' }, error === 'too large' ? 413 : 400);
  if (body.act === 'out') return reply(req, { ok: true }, 200, { 'set-cookie': signOutCookie() });
  const s = await signIn(req, body); if (s.stop) return s.stop;
  const r = reply(req, { ok: true, email: s.email, weak: isWeak() });
  s.cookies.forEach((v, k) => r.headers.append(k, v));
  return r;
};
