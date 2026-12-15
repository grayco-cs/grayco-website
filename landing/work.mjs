// The starting job-photo list (📸 Job photos), made from the photos in landing/pages.mjs. Once a list is pushed from the
// CRM, that list is used instead (landing/edits.mjs shownWork) — this file is only the starting point.
import { SERVICES } from './pages.mjs';
export const WORK_CATS = SERVICES.map(s => s.slug);
export const SEED_WORK = SERVICES.flatMap(s => (s.photos || []).map(p => ({
  id: s.slug.split('-')[0] + '-' + p[0].replace(/^\/img\/|\.\w+$/g, ''), cat: s.slug, kind: 'photo',
  photos: [[p[0], p[1]]], title: p[2] || '', note: p[3] || '', at: '2026-12-15'
})));
