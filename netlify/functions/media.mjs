import { getStore } from '@netlify/blobs';
import { gateGet, SEC, MEDIA_TYPES as TYPES } from './_guard.mjs';
// siteguard: only serves the photo/video types upload-media accepts (an older upload of any other type is sent as a
// download, never shown inline), nosniff, and 300 files per IP per minute.
export default async (req) => {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[\w-]{1,64}$/.test(id)) return new Response('Not found', { status: 404, headers: SEC });
  const stop = await gateGet(req, 'media', 300); if (stop) return stop;
  const store = getStore('grayco-media');
  const res = await store.getWithMetadata(id, { type: 'arrayBuffer' });
  if (!res) return new Response('Not found', { status: 404, headers: SEC });
  const type = String(res.metadata?.type || '').toLowerCase(), safe = TYPES.includes(type);
  return new Response(res.data, { headers: Object.assign({ 'content-type': safe ? type : 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable',
    'content-security-policy': "default-src 'none'; sandbox" }, safe ? {} : { 'content-disposition': 'attachment' }, SEC) });
};
