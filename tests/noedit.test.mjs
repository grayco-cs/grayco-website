// The public site carries no editor: no gear, no sign-in box, no "Edit website" (owner, 27 Dec 2026: everything is edited in the CRM).
import { readFileSync } from 'node:fs';
const t = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const bad = ['admFab', "getElementById('editor')", 'adm-fab', 'Edit website', 'Site admin', 'doLogin', 'grayco-admin', "'editing'", 'check-login', 'save-content', 'upload-media', '#edit\''].filter(w => t.includes(w));
if (bad.length) { console.error('FAIL the page still has:', bad.join(', ')); process.exit(1); }
console.log('ok — no editor on the public page');
