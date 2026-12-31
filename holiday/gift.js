/* GrayCo website — New Year's gift (owner 12/31/2026): everyone who opens the site from December 31, 2026 through Sunday, January 3, 2027
   (Memphis time) sees "Happy New Year" once, on the first page they open, with the fireworks going behind it: $100 of
   GrayCo credit toward a project, and a short sign-up to get it. Not on the next pages, not again that day, never after
   they signed up. Asked for by holiday/newyear.js on those days, and by the news story /posts/2027/, whose sign-up
   form is this same one and stays after them (without the $100). The sign-up is the CRM's own referral program
   (website-intake, type "referral"): the CRM puts the $100 on the member's balance. */
(function(w, d){
  'use strict';
  if (w.GCGift) return;
  var API = 'https://crm.grayco-cs.com/.netlify/functions/website-intake', live = /(^|\.)grayco-cs\.com$/.test(w.location.hostname);
  function day(t){ return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t); }
  function open(){ var x = day(new Date()); return (x >= '2026-12-31' && x <= '2027-01-03') || (!live && /[?&]gift=1/.test(w.location.search)); }
  function get(k){ try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var tok = '', tokAt = 0;
  function token(){ if (tok && Date.now() - tokAt < 72e6) return Promise.resolve(tok);
    return fetch(API + '?form=1', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(j){ if (j && j.token) { tok = j.token; tokAt = Date.now(); } return tok; }, function(){ return ''; }); }
  function ready(){ return token().then(function(t){ var wait = 3600 - (Date.now() - tokAt); return t && wait > 0 ? new Promise(function(ok){ setTimeout(function(){ ok(t); }, wait); }) : t; }); }

  var FIELDS = '<p hidden><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off" maxlength="200"></label></p>' +
    '<label>Your name<input name="name" required autocomplete="name" maxlength="80"></label>' +
    '<label>Mobile number<input name="phone" type="tel" inputmode="tel" required autocomplete="tel" maxlength="30"></label>' +
    '<label class="gg-e">E-mail<input name="email" type="email" required autocomplete="email" maxlength="254"></label>';
  /* puts the sign-up in box; done(j) after it worked */
  function form(box, done){ var gift = open(), f = d.createElement('form'); f.className = 'gg-form'; f.noValidate = true;
    f.innerHTML = FIELDS + '<button type="submit">' + (gift ? 'Get my $100' : 'Join free') + '</button><p class="gg-msg" role="status" aria-live="polite"></p><p class="gg-txt" style="margin:8px 0 0;font-size:12.5px;line-height:1.45;opacity:.85">We’ll text your GrayCo portal link to this number. Reply STOP to opt out.</p>';
    box.innerHTML = ''; box.appendChild(f);
    f.addEventListener('focusin', token, { once: true });
    f.addEventListener('submit', function(ev){ ev.preventDefault();
      var v = function(k){ return String(f.elements[k].value || '').trim(); }, b = f.querySelector('button'), m = f.querySelector('.gg-msg'),
        say = function(t, bad, el){ m.textContent = t; m.className = 'gg-msg' + (bad ? ' bad' : ''); if (el) el.focus(); };
      if (b.disabled) return;
      if (!v('name')) return say('Please add your name.', 1, f.elements.name);
      if (v('phone').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return say('Please add your 10-digit mobile number.', 1, f.elements.phone);
      if (!/^[^@\s<>]+@[^@\s<>]+\.[a-z]{2,}$/i.test(v('email'))) return say('Please check your e-mail address.', 1, f.elements.email);
      var g = w.GC && w.GC.guard ? w.GC.guard.check({ name: v('name'), email: v('email'), phone: v('phone'), message: 'New Year gift', website: v('website') }) : { ok: true };
      if (g.bot) { f.reset(); return say('Thank you.'); }
      if (g.dup) return say('We already have your sign-up. Thank you.');
      if (g.error) return say(g.error, 1);
      b.disabled = true; say('Saving…');
      var at = {}; try { at = w.GC && w.GC.attribution ? w.GC.attribution() : {}; } catch (e) {}
      ready().then(function(t){ return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, at, { type: 'referral', name: v('name'), email: v('email'), phone: v('phone'),
          how_know: gift ? "New Year's $100 on the website" : 'Website news story', website: v('website'), page: w.location.href.slice(0, 300), via: 'grayco-cs.com new year 2027', token: t })) }); })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok || j.ok === false) throw { say: j.error }; return j; }); })
        .then(function(j){ if (g.h && w.GC && w.GC.guard) w.GC.guard.sent(g.h); set('gc_gift27', 'joined');
          var c = j.member && /^R-[A-Z0-9]{6}$/.test(j.member.code || '') ? j.member.code : '', n = v('name').split(/\s+/)[0], k = d.createElement('div'); k.className = 'gg-ok'; k.tabIndex = -1;
          k.innerHTML = '<h3>' + (gift ? 'It’s yours, ' : 'You’re in, ') + esc(n) + '.</h3>' + (gift && c ? '<p>Your $100 of GrayCo credit is saved to ' + esc(v('email')) + '.</p>' : '<p>We have your sign-up.</p>') +
            (c ? '<p>Your member code is <b>' + esc(c) + '</b>. Mention it when you book your project.</p>' : '') + '<p>We’ll text you the link to your own GrayCo portal (9 AM to 5 PM).</p><a href="/contact">Tell us about your project</a>';
          box.innerHTML = ''; box.appendChild(k); k.focus({ preventScroll: true }); if (done) done(j); })
        .catch(function(e){ b.disabled = false; if (e && /reload/i.test(e.say || '')) tok = ''; say(e && e.say || 'That did not go through. Please try again, or call (901) 585-0944.', 1); });
    }); }

  /* ── the greeting on the first page ── */
  var CSS = '#gcGift{position:fixed;inset:0;z-index:2147483100;display:flex;padding:14px;background:rgba(6,8,28,.5);overflow:auto;overscroll-behavior:contain;animation:gg-in .5s ease-out both}' +
    '#gcGift[hidden]{display:none}@keyframes gg-in{from{opacity:0}}@keyframes gg-up{from{transform:translateY(26px) scale(.96)}}' +
    '#gcGift .gg{position:relative;margin:auto;flex:none;width:min(100%,460px);background:#0A0D2B;color:#fff;border-radius:22px;overflow:hidden;text-align:center;box-shadow:0 0 0 1.5px #EBC56E,0 0 34px rgba(235,197,110,.45),0 30px 80px rgba(0,0,0,.6);animation:gg-up .7s cubic-bezier(.16,1,.3,1) both;font:400 16px/1.5 var(--body-x,"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Arial,sans-serif)}' +
    '#gcGift video{display:block;width:100%;aspect-ratio:1080/560;object-fit:cover;object-position:50% 62%;background:#070a24 url(/img/ny2027.jpg) 50% 62%/cover}' +
    '#gcGift .gg-in{padding:10px 26px 22px}#gcGift h2{margin:0;text-wrap:balance;font:700 clamp(25px,7vw,31px)/1.12 var(--display,"Archivo",system-ui,sans-serif);color:#fff;letter-spacing:-.01em}' +
    '#gcGift .gg-amt{margin:8px 0 2px;font:800 clamp(62px,18vw,84px)/.95 var(--display,"Archivo",system-ui,sans-serif);letter-spacing:-.02em;background:linear-gradient(180deg,#FFF7E0 15%,#FFDf9A 55%,#E5AC4C);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '#gcGift .gg-in>p{margin:4px 0 14px;color:#D9DCF3}#gcGift .gg-fine{margin:12px 0 0!important;font-size:12.5px;color:#A5AACB!important}#gcGift .gg-fine a{color:#F0D9A0}' +
    '#gcGift .gg-x{position:absolute;right:10px;top:10px;z-index:2;width:44px;height:44px;border:0;border-radius:50%;background:rgba(6,8,28,.6);color:#fff;font:400 26px/1 system-ui;cursor:pointer}#gcGift :focus-visible{outline:2.5px solid #fff;outline-offset:2px}' +
    'form.gg-form{display:grid;gap:10px;text-align:left;margin:0;padding:0;border:0;background:none;box-shadow:none;max-width:none}form.gg-form p[hidden]{display:none}.gg-form label{font:500 13.5px/1.4 "IBM Plex Sans",system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#C9CDE9;display:block;margin:0}.gg-form input{display:block;width:100%;box-sizing:border-box;margin-top:4px;min-height:46px;padding:10px 13px;border:1px solid #4A5088;border-radius:11px;background:#141842;color:#fff;font:400 16px/1.3 inherit;font-family:inherit}' +
    '.gg-form input:focus{outline:2px solid #EBC56E;outline-offset:0;border-color:transparent}.gg-form button,.gg-ok a{display:block;width:100%;box-sizing:border-box;margin-top:6px;min-height:52px;padding:14px 18px;border:0;border-radius:26px;background:linear-gradient(180deg,#FFE9B4,#EBC56E 60%,#DDA843);color:#0C1030;font:700 17px/1.3 var(--display,"Archivo",system-ui,sans-serif);text-align:center;text-decoration:none;cursor:pointer;box-shadow:0 0 22px rgba(235,197,110,.4)}' +
    '.gg-form button:disabled{opacity:.65}.gg-msg{margin:0;min-height:0;font-size:14.5px;color:#F0D9A0}.gg-msg.bad{color:#FFB4A8}.gg-ok{outline:none;color:#D9DCF3}.gg-ok h3{margin:0 0 6px;font:700 26px/1.2 var(--display,"Archivo",system-ui,sans-serif);color:#fff}.gg-ok p{margin:0 0 8px}.gg-ok b{color:#FFE3A0;letter-spacing:.04em}.gg-ok a{margin-top:16px}' +
    '@media (min-width:560px){#gcGift .gg{width:520px}#gcGift .gg-form{grid-template-columns:1fr 1fr}#gcGift .gg-e,#gcGift .gg-form button,#gcGift .gg-msg{grid-column:1/-1}}@media (max-height:900px){#gcGift video{aspect-ratio:1080/430}}@media (max-height:700px){#gcGift video{aspect-ratio:1080/330}#gcGift .gg-amt{font-size:56px}}@media (prefers-reduced-motion:reduce){#gcGift,#gcGift .gg{animation:none}}';
  function css(){ if (d.getElementById('gg-css')) return; var s = d.createElement('style'); s.id = 'gg-css'; s.textContent = CSS; d.head.appendChild(s); }
  function typing(){ var a = d.activeElement, l, i; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    /* a form somebody already filled in is never covered */
    for (l = d.querySelectorAll('input,textarea'), i = 0; i < l.length; i++) if (!/^(hidden|submit|button|checkbox|radio)$/.test(l[i].type) && l[i].value && l[i].value !== l[i].defaultValue && l[i].offsetParent) return true;
    return false; }
  function toMid(){ return (new Date('2027-01-01T06:00:00Z') - Date.now()) / 1000; }
  function greet(){
    if (d.getElementById('gcGift')) return;
    if (d.hidden || typing()) return void setTimeout(greet, 2500);
    var s = toMid(); if (s < 45 && s > -24) return void setTimeout(greet, (s + 24) * 1000);   /* the countdown and the midnight show come first */
    if (!open()) return;
    set('gc_gift27', day(new Date())); css();
    var calm = w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, was = d.activeElement, o = d.createElement('div');
    o.id = 'gcGift'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'gg-t');
    o.innerHTML = '<div class="gg" tabindex="-1"><button type="button" class="gg-x" aria-label="Close">×</button><video muted playsinline poster="/img/ny2027.jpg" aria-hidden="true" tabindex="-1"></video>' +
      '<div class="gg-in"><h2 id="gg-t">Happy New Year! Congrats, you’ve got</h2><div class="gg-amt">$100</div><p>of GrayCo credit toward your project.<br>Sign up and it’s yours.</p><div class="gg-box"></div>' +
      '<p class="gg-fine">Sign up by midnight Sunday, January 3. One per household, for GrayCo work, not cash. <a href="/posts/2027/">Get up to $1,000+ more</a></p></div></div>';
    var tm = 0;
    function shut(){ clearTimeout(tm); d.removeEventListener('keydown', key, true); o.remove(); if (was && was.focus) try { was.focus({ preventScroll: true }); } catch (e) {} }
    function key(e){ if (e.key === 'Escape') { e.stopPropagation(); return shut(); }
      if (e.key !== 'Tab') return; var l = [].filter.call(o.querySelectorAll('a,button,input'), function(x){ return x.getClientRects().length && x.tabIndex >= 0; }), a = l[0], z = l[l.length - 1];
      if (e.shiftKey ? d.activeElement === a || !o.contains(d.activeElement) || d.activeElement === o.firstChild : d.activeElement === z) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } }
    o.addEventListener('click', function(e){ if (e.target === o || (e.target.closest && e.target.closest('.gg-x'))) shut(); });
    d.addEventListener('keydown', key, true);
    form(o.querySelector('.gg-box'), function(){ o.querySelector('h2').textContent = 'Happy New Year!'; var p = o.querySelector('.gg-in>p'); if (p) p.hidden = true; p = o.querySelector('.gg-fine'); p.innerHTML = 'Send a friend and <a href="/posts/2027/">get up to $1,000+ more</a>'; });
    d.body.appendChild(o); o.firstChild.focus({ preventScroll: true });
    var v = o.querySelector('video'); if (!calm) { v.src = '/img/ny2027.mp4'; var pl = v.play(); if (pl && pl.catch) pl.catch(function(){}); }
    if (s > 45) tm = setTimeout(function(){ if (!typing()) o.hidden = true; setTimeout(function(){ o.hidden = false; }, 40000); }, (s - 14) * 1000);   /* left open: out of the way for midnight */
  }
  w.GCGift = { open: open, form: function(box, done){ css(); form(box, done); }, greet: greet };
  var last = get('gc_gift27'), first = true; try { first = !sessionStorage.getItem('gc_gift_seen'); sessionStorage.setItem('gc_gift_seen', '1'); } catch (e) {}
  if (/^\/posts\/2027\/?/.test(w.location.pathname) || !open() || !first || last === 'joined' || last === day(new Date())) return;
  var urgent = /^\/(water|fire|mold)-/.test(w.location.pathname);   /* somebody with water in the house sees the phone number first */
  var go = function(){ setTimeout(greet, urgent ? 15000 : 3400); };
  if (d.readyState === 'complete') go(); else w.addEventListener('load', go);
})(window, document);
