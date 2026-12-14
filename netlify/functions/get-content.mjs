import { getStore } from '@netlify/blobs';
import { gateGet, SEC, corsHeaders } from './_guard.mjs';
// siteguard: 120 reads per IP per minute (every page view reads once), CORS to GrayCo's own pages only.
export default async (req) => {
  const stop = await gateGet(req, 'get', 120); if (stop) return stop;
  const store = getStore('grayco-site');
  const s = await store.get('content');
  return new Response(s || '{}', { headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, SEC, corsHeaders(req)) });
};
