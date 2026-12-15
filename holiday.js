/* GrayCo website — holiday themes (owner, 15 Dec 2026): on holidays the whole site changes — colors, a banner, a few
   decorations. Big holidays run a few days around the day; smaller ones only on the day itself. Each one can be turned off,
   re-worded or re-dated from GrayCo CRM (📣 Marketing → 🌐 Website → 🎄 Holiday themes), which saves into the site's content
   ("holidays"). Preview any theme: add ?holiday=christmas (newyear, memorial, july4, labor, halloween, veterans,
   thanksgiving) to any page address — only for that visit. No timers that call anything; one read of the content. */
(function(){
  'use strict';
  if (window.GCHoliday) return;
  var D = document, R = D.documentElement;
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function day(y, m, d){ return new Date(y, m - 1, d, 12); }
  function add(d, n){ var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function nthDow(y, m, dow, n){ var d = day(y, m, 1); while (d.getDay() !== dow) d = add(d, 1); return add(d, 7 * (n - 1)); }
  function lastDow(y, m, dow){ var d = day(y, m + 1, 0); while (d.getDay() !== dow) d = add(d, -1); return d; }
  /* key → [name, theme, window for year y as [start, end]] */
  var CAL = {
    newyear:      ['New Year',      function(y){ return [day(y - 1, 12, 28), day(y, 1, 4)]; }, 'Happy New Year from all of us at GrayCo!'],
    memorial:     ['Memorial Day',  function(y){ var d = lastDow(y, 5, 1); return [d, d]; }, 'This Memorial Day we honor those who gave everything for our country.'],
    july4:        ['4th of July',   function(y){ return [day(y, 7, 1), day(y, 7, 7)]; }, 'Happy 4th of July from GrayCo Construction Services!'],
    labor:        ['Labor Day',     function(y){ var d = nthDow(y, 9, 1, 1); return [d, d]; }, 'Happy Labor Day — thank you to every tradesperson who builds this country.'],
    halloween:    ['Halloween',     function(y){ return [day(y, 10, 27), day(y, 11, 1)]; }, 'Happy Halloween from GrayCo!'],
    veterans:     ['Veterans Day',  function(y){ return [day(y, 11, 11), day(y, 11, 11)]; }, 'Thank you to every veteran. Happy Veterans Day.'],
    thanksgiving: ['Thanksgiving',  function(y){ var d = nthDow(y, 11, 4, 4); return [add(d, -1), add(d, 3)]; }, 'Happy Thanksgiving from our family to yours.'],
    christmas:    ['Christmas',     function(y){ return [day(y, 12, 20), day(y, 12, 27)]; }, 'Merry Christmas from all of us at GrayCo!']
  };
  var LOOK = {   /* colors stay readable: white text on the accent, the "ink" for headings and the nav */
    christmas:    { ink: '#14532d', accent: '#c8102e', fall: '❄', n: 26, badge: '🎄' },
    newyear:      { ink: '#111827', accent: '#a16207', fall: '✦', n: 26, badge: '🎆', colors: ['#facc15', '#f472b6', '#60a5fa', '#a16207'] },
    july4:        { ink: '#0a3161', accent: '#b22234', fall: '★', n: 22, badge: '🇺🇸', colors: ['#b22234', '#0a3161', '#93c5fd'] },
    halloween:    { ink: '#3b0764', accent: '#ea580c', fall: '🦇', n: 8, badge: '🎃' },
    thanksgiving: { ink: '#431407', accent: '#b45309', fall: '🍂', n: 12, badge: '🦃' },
    memorial:     { ink: '#0a3161', accent: '#b22234', badge: '🇺🇸' },
    labor:        { ink: '#0a3161', accent: '#b22234', badge: '🇺🇸' },
    veterans:     { ink: '#0a3161', accent: '#b22234', badge: '🇺🇸' }
  };
  var okDay = function(v){ return /^20\d\d-[01]\d-[0-3]\d$/.test(String(v || '')); };
  function pick(over, today){
    over = over || {};
    var t = ymd(today), y = today.getFullYear();
    var keys = Object.keys(CAL);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i]; if (over[k + 'Off'] === true) continue;
      var s = over[k + 'Start'], e = over[k + 'End'];
      if (okDay(s) && okDay(e) && e >= ymd(add(today, -60))) { if (s <= t && t <= e) return k; continue; }   /* other dates count for that year only; later the usual dates come back */
      var ys = [y, y + 1];   /* New Year's window starts in the year before */
      for (var j = 0; j < ys.length; j++) { var w = CAL[k][1](ys[j]); if (ymd(w[0]) <= t && t <= ymd(w[1])) return k; }
    }
    return '';
  }
  var applied = '';
  function css(){
    if (D.getElementById('gc-holiday-css')) return;
    var st = D.createElement('style'); st.id = 'gc-holiday-css';
    var out = '';
    var TINT = { christmas: '10,52,30', newyear: '12,12,22', july4: '10,30,72', memorial: '10,30,72', labor: '10,30,72', veterans: '10,30,72', halloween: '32,6,52', thanksgiving: '58,22,6' };
    Object.keys(LOOK).forEach(function(k){ var L = LOOK[k], c = TINT[k];
      out += 'html[data-holiday="' + k + '"]{--ink:' + L.ink + ';--accent:' + L.accent + ';--dark:rgb(' + c + ')}' +
        'html[data-holiday="' + k + '"] .top2::after{background:linear-gradient(90deg,rgba(' + c + ',.94) 0%,rgba(' + c + ',.78) 42%,rgba(' + c + ',.15) 100%),linear-gradient(0deg,rgba(' + c + ',.85),transparent 45%)}'; });
    out += '#gcHoliday{background:var(--ink);color:#fff;font:700 15px/1.4 var(--sans,system-ui,sans-serif);text-align:center;padding:10px 44px;position:relative;letter-spacing:.01em}' +
      'html[data-holiday="july4"] #gcHoliday,html[data-holiday="memorial"] #gcHoliday,html[data-holiday="labor"] #gcHoliday,html[data-holiday="veterans"] #gcHoliday{background:linear-gradient(90deg,#b22234 0 33%,#0a3161 33% 67%,#b22234 67%)}' +
      'html[data-holiday="christmas"] #gcHoliday{background:repeating-linear-gradient(135deg,#c8102e 0 18px,#a00d24 18px 36px)}' +
      'html[data-holiday="newyear"] #gcHoliday{background:#111827;color:#facc15}' +
      'html[data-holiday="halloween"] #gcHoliday{background:#1c0533;color:#fdba74}' +
      'html[data-holiday="thanksgiving"] #gcHoliday{background:#7c2d12;color:#fde68a}' +
      '#gcHoliday button{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:inherit;font-size:20px;width:36px;height:36px;cursor:pointer}' +
      '.gc-hol-badge{display:inline-block;margin-left:6px;font-size:22px;vertical-align:middle;line-height:1}' +
      '#gcFall{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2147483000}' +
      '#gcFall span{position:absolute;top:-40px;animation:gcFall linear forwards;opacity:.9;will-change:transform}' +
      '@keyframes gcFall{to{transform:translateY(110vh) rotate(260deg)}}' +
      '@media (prefers-reduced-motion:reduce){#gcFall{display:none}}';
    st.textContent = out; (D.head || R).appendChild(st);
  }
  function fall(k){
    var L = LOOK[k]; if (!L.fall || !D.body) return;
    try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; if (sessionStorage.getItem('gc_hol_fall') === k) return; sessionStorage.setItem('gc_hol_fall', k); } catch (e) {}
    var box = D.createElement('div'); box.id = 'gcFall'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < L.n; i++) {
      var s = D.createElement('span'); s.textContent = L.fall;
      s.style.left = Math.round(Math.random() * 98) + 'vw'; s.style.fontSize = (12 + Math.round(Math.random() * 14)) + 'px';
      s.style.animationDuration = (6 + Math.random() * 6).toFixed(1) + 's'; s.style.animationDelay = (Math.random() * 4).toFixed(1) + 's';
      s.style.color = L.colors ? L.colors[i % L.colors.length] : (k === 'christmas' ? '#e0f2fe' : '');
      if (k === 'christmas') s.style.textShadow = '0 0 2px rgba(20,83,45,.6)';
      box.appendChild(s);
    }
    D.body.appendChild(box);
    setTimeout(function(){ if (box.parentNode) box.parentNode.removeChild(box); }, 16000);   /* one gentle pass, then gone */
  }
  function apply(over){
    var q = ''; try { q = new URLSearchParams(location.search).get('holiday') || ''; } catch (e) {}
    var k = CAL[q] ? q : pick(over, new Date());
    if (k === applied && D.getElementById('gcHoliday')) return k;
    var old = D.getElementById('gcHoliday'); if (old) old.parentNode.removeChild(old);
    var ob = D.querySelectorAll('.gc-hol-badge'); for (var i = 0; i < ob.length; i++) ob[i].parentNode.removeChild(ob[i]);
    applied = k;
    if (!k) { R.removeAttribute('data-holiday'); return ''; }
    css(); R.setAttribute('data-holiday', k);
    var text = String((over && over[k + 'Banner']) || CAL[k][2]).slice(0, 160);
    var hid = false; try { hid = sessionStorage.getItem('gc_hol_x') === k + '|' + text; } catch (e) {}
    if (!hid && D.body) {
      var b = D.createElement('div'); b.id = 'gcHoliday'; b.setAttribute('role', 'note');
      b.appendChild(D.createTextNode((LOOK[k].badge ? LOOK[k].badge + ' ' : '') + text));
      var x = D.createElement('button'); x.setAttribute('aria-label', 'Close'); x.textContent = '×';
      x.onclick = function(){ try { sessionStorage.setItem('gc_hol_x', k + '|' + text); } catch (e) {} b.parentNode.removeChild(b); };
      b.appendChild(x); D.body.insertBefore(b, D.body.firstChild);
    }
    var brand = D.querySelector('header .brand, header a.logo, .top a[href="/"]');
    if (brand && LOOK[k].badge) { var g = D.createElement('span'); g.className = 'gc-hol-badge'; g.setAttribute('aria-hidden', 'true'); g.textContent = LOOK[k].badge; brand.appendChild(g); }
    fall(k);
    return k;
  }
  window.GCHoliday = { apply: apply, pick: pick, CAL: CAL, ymd: ymd, active: function(){ return applied; } };
  function start(){
    apply(null);   /* the built-in calendar right away … */
    if (window.__GC_SPA__) { if (window.__GC_HOL_OVER) apply(window.__GC_HOL_OVER); return; }   /* … the home page app passes the CRM's changes itself (it already reads the content) */
    try { fetch('/.netlify/functions/get-content', { cache: 'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(c){ if (c && c.holidays) apply(c.holidays); }).catch(function(){}); } catch (e) {}
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
