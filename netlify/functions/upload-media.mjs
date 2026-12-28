import { randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { editorOf } from './_auth.mjs';
import { limited, readJson, reply, tooMany, gatePost, MEDIA_TYPES as TYPES } from './_guard.mjs';
// siteguard: own pages only; photos (JPEG/PNG/WebP/GIF/AVIF) and videos (MP4/WebM/MOV) only — never SVG or HTML, which
// could run script when served from grayco-cs.com; 5 MB file / 7.5 MB body; 60 uploads per IP per hour.
const MAX = 5 * 1024 * 1024;
const MAGIC = { 'image/jpeg': b => b[0] === 0xff && b[1] === 0xd8, 'image/png': b => b[0] === 0x89 && b[1] === 0x50,
  'image/gif': b => b.subarray(0, 3).toString() === 'GIF', 'image/webp': b => b.subarray(8, 12).toString() === 'WEBP',
  'image/avif': b => b.subarray(4, 8).toString() === 'ftyp', 'video/mp4': b => b.subarray(4, 8).toString() === 'ftyp',
  'video/quicktime': b => ['ftyp', 'moov', 'mdat', 'wide', 'free'].includes(b.subarray(4, 8).toString()), 'video/webm': b => b.readUInt32BE(0) === 0x1a45dfa3 };
export default async (req) => {
  const stop = await gatePost(req); if (stop) return stop;
  if (await limited(req, 'upload', 60, 3600e3)) return tooMany(req, 60);
  const { body, error } = await readJson(req, Math.ceil(MAX * 4 / 3) + 8192);
  if (error) return reply(req, { error: error === 'too large' ? 'File is over 5 MB — for videos, upload to YouTube and paste the link' : 'Bad request' }, error === 'too large' ? 413 : 400);
  const who = await editorOf(req, body); if (who.stop) return who.stop;
  const type = String(body.type || '').toLowerCase();
  if (!TYPES.includes(type)) return reply(req, { error: 'Only photos (JPEG, PNG, WebP, GIF) and videos (MP4, WebM, MOV) can be uploaded' }, 400);
  const bytes = Buffer.from(String(body.data || ''), 'base64');
  if (bytes.length < 12) return reply(req, { error: 'Empty file' }, 400);
  if (bytes.length > MAX) return reply(req, { error: 'File is over 5 MB — for videos, upload to YouTube and paste the link' }, 413);
  if (!MAGIC[type](bytes)) return reply(req, { error: 'That file is not the kind of photo or video it says it is' }, 400);
  const id = Date.now().toString(36) + randomBytes(5).toString('hex');   /* our own name: an upload never replaces an older photo */
  const store = getStore('grayco-media');
  await store.set(id, bytes, { metadata: { type, name: String(body.name || '').replace(/[^\w .()-]/g, '').slice(0, 120) } });
  return reply(req, { ok: true, url: '/.netlify/functions/media?id=' + id });
};
