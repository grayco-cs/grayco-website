/* GrayCo website — New Year (December 28 to January 4; loaded on those days only, by the lines in <head>).
   The idea: night over Memphis, drawn as one fine gold line like the site's own layout line — the river bridge, the
   Pyramid, downtown, and at the end of the line a house. The line stands on the rule under the top photo and comes back,
   quieter, in the footer. On the first page of a visit thin sparks go up from it over the top photo while the year, set in
   the site's own headline type, turns over; then everything is calm. A page change opens the next page from the spot that
   was pressed; main buttons give a few sparks under the finger; photos get a gold hairline. Nothing here is a picture file
   or an emoji: line drawings and a drawing sheet only. "Reduce motion" gets the same look, standing still. */
(function(w, d){
  'use strict';
  var G = w.GCHoliday; if (!G || !G.day) return;
  var GOLD = '#EBC56E', PALE = '#FFF3D0', ICE = '#C9D8FF', NIGHT = '#0C1030';
  var H = 'html[data-holiday=newyear]', M = H + '.gc-m';
  var svg = function(box, body){ return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '" fill="none" stroke="' + GOLD + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>') + '")'; };
  var P = function(dd, o){ return '<path vector-effect="non-scaling-stroke" stroke-width="' + (o || 1.15) + '" d="' + dd + '"/>'; };
  /* the line: bridge deck and its two arches with hangers, the Pyramid, downtown, a house */
  var SKY = svg('0 0 1200 120',
    P('M0 98H476M70 98V120M250 98V120M430 98V120M70 98Q160 -18 250 98Q340 -18 430 98') +
    P('M100 98V66M130 98V46M160 98V40M190 98V46M220 98V66M280 98V66M310 98V46M340 98V40M370 98V46M400 98V66', .7) +
    P('M506 120L570 44L634 120M570 44L594 120') +
    P('M660 120V90H682V68H706V80H724V34H737V14V34H754V60H770V58H776V46H783V22V46H792V58H798V76H820V54H848V84H864V66H892V94H908V120') +
    P('M1012 120V88M1000 92L1060 52L1120 92M1108 120V88M1086 69V56H1097V77M1050 120V99H1069V120'));
  /* a spark: eight fine rays, long and short */
  var RAYS = svg('0 0 64 64', P('M32 4V20M32 44V60M4 32H20M44 32H60', 1.3) + P('M13 13L22 22M51 13L42 22M13 51L22 42M51 51L42 42', .9));
  var STAR = 'polygon(50% 0,59% 41%,100% 50%,59% 59%,50% 100%,41% 59%,0 50%,41% 41%)';

  var css =
    /* night and gold where the page is dark; the deep gold of the head lines stays where the page is light */
    H + ' .top2 .tr2{position:relative;border-top-color:rgba(235,197,110,.5)}' +
    H + ' .top2 .tr2 li::before{color:' + GOLD + '}' +
    H + ' .top2 .tr2::before{content:"";position:absolute;right:0;bottom:100%;width:min(100%,680px);aspect-ratio:10/1;background:' + SKY + ' right bottom/100% 100% no-repeat;pointer-events:none}' +
    H + ' .top2 .k2::before,' + H + ' .kicker::before,' + H + ' .head .kicker::after{background:' + GOLD + ';clip-path:' + STAR + ';transform:scale(1.7)}' +
    H + ' .kicker::before,' + H + ' .head .kicker::after{background:var(--accent)}' +
    H + ' main>.hero::after{content:"";position:absolute;right:max(20px,calc(50% - 540px));bottom:0;width:min(86%,420px);aspect-ratio:10/1;background:' + SKY + ' right bottom/100% 100% no-repeat;opacity:.75;pointer-events:none}' +
    H + ' .hero .btn.g{border-color:rgba(235,197,110,.7)}' +
    H + ' .cta{background:#161C4C;border-top:1px solid rgba(235,197,110,.55)}' + H + ' .cta .btn{background:' + GOLD + ';border-color:' + GOLD + ';color:' + NIGHT + '}' +
    H + ' .cta .btn.o{background:' + GOLD + ';color:' + NIGHT + '}' +
    H + ' .cta .btn:hover{background:#fff;border-color:#fff;color:' + NIGHT + '}' +
    H + ' .t2 .tg{background:' + GOLD + ';color:' + NIGHT + '}' +
    H + ' .t2::after{background:linear-gradient(0deg,rgba(8,11,36,.92),rgba(8,11,36,.08) 60%)}' +
    H + ' footer ul a:hover{color:' + GOLD + '}' +
    /* the banner: a spark before the words, a gold hairline under it */
    H + ' #gcHoliday{box-shadow:inset 0 -1px rgba(235,197,110,.45)}' +
    H + ' #gcHoliday::before{content:"";display:inline-block;width:17px;height:17px;margin:0 9px -3px 0;background:' + RAYS + ' center/contain no-repeat}' +
    /* logo touch: one small spark over the roof */
    H + ' header .brand,' + H + ' header.top a[aria-label]{position:relative}' +
    H + ' header .brand::after,' + H + ' header.top a[aria-label]::after{content:"";position:absolute;left:calc(100% - 2px);top:-3px;width:15px;height:15px;background:var(--accent);clip-path:' + STAR + ';pointer-events:none}' +
    M + ' header .brand::after,' + M + ' header.top a[aria-label]::after{animation:ny-wink 9s ease-in-out 2s infinite}' +
    H + '.gc-bg header .brand::after,' + H + '.gc-bg header.top a[aria-label]::after{animation-play-state:paused}' +
    '@keyframes ny-wink{0%,86%,100%{transform:none;opacity:1}90%{transform:scale(.3) rotate(45deg);opacity:.4}94%{transform:scale(1.5) rotate(90deg);opacity:1}}' +
    /* photo frames: a gold hairline just inside the edge; it is drawn as the photo comes into view */
    H + ' .t2::before,' + H + ' .pw::after,' + H + ' main .ph::after{content:"";position:absolute;inset:9px;width:auto;height:auto;background:none;border:1px solid rgba(235,197,110,.78);border-radius:2px;z-index:1;pointer-events:none}' +
    H + ' main .ph::after{z-index:2}' + H + ' .ph .tag{z-index:3}' + H + ' .pw span{z-index:2}' +
    M + ' .t2.gb:not(.gb0)::before,' + M + ' .pw.gb:not(.gb0)::after,' + M + ' main .ph.gb:not(.gb0)::after{animation:ny-line 1.1s cubic-bezier(.16,1,.3,1) .45s backwards}' +
    '@keyframes ny-line{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}' +
    /* dividers: the mark at the end of a rule turns once as the rule is drawn */
    M + ' .head.gb:not(.gb0) .kicker::after{animation:ny-turn 1.2s cubic-bezier(.16,1,.3,1) .5s backwards}' +
    '@keyframes ny-turn{from{transform:scale(0) rotate(-90deg);opacity:0}60%{transform:scale(2.6) rotate(0deg);opacity:1}to{transform:scale(1.7)}}' +
    /* the year over the top photo, in the headline type, as an outline */
    '.ny-yr{position:absolute;z-index:1;right:max(22px,calc(50% - 640px));top:clamp(26px,7vh,70px);display:flex;font:800 clamp(72px,12.5vw,190px)/1 var(--display,"Archivo",sans-serif);font-variation-settings:"wdth" 63;letter-spacing:.01em;color:transparent;-webkit-text-stroke:1.2px ' + GOLD + ';opacity:.62;pointer-events:none;user-select:none;transition:opacity 1.2s ease-out}' +
    '.ny-yr b{font-weight:inherit;display:block;height:1em;overflow:hidden;padding:0 .02em}.ny-yr b i{display:block;font-style:normal;height:1em}' +
    '.ny-yr.ny-on b i{transform:translateY(-100%)}.ny-yr.ny-go{opacity:1}.ny-yr.ny-go b i{transition:transform 1s cubic-bezier(.16,1,.3,1)}' +
    '@media (max-width:820px){.ny-yr{top:18px;font-size:86px;-webkit-text-stroke-width:1px;opacity:.5}}' +
    /* first page of a visit: the line is drawn from the river to the house */
    '.gc-first' + H + ' .top2:not(.gc-still) .tr2::before{animation:ny-line 1.9s cubic-bezier(.3,.6,.2,1) .7s backwards}' +
    '.gc-first' + H + ' main>.hero::after{animation:ny-line 1.9s cubic-bezier(.3,.6,.2,1) .5s backwards}' +
    /* footer: the same line, quieter, with a spark now and then while it is on the screen */
    H + ' #footer .wm-row,' + H + ' body>footer{position:relative}' +
    '.ny-foot{position:absolute;right:0;bottom:0;width:min(58%,560px);aspect-ratio:10/1;background:' + SKY + ' right bottom/100% 100% no-repeat;opacity:.6;pointer-events:none}' +
    'body>footer>.ny-foot{right:max(20px,calc(50% - 540px));width:min(70%,420px)}' +
    '.ny-foot i{position:absolute;width:54px;height:54px;margin:-27px;background:' + RAYS + ' center/contain no-repeat;opacity:0}' +
    '.ny-foot i:first-child{left:31%;top:-58%}.ny-foot i+i{left:72%;top:-110%;width:38px;height:38px;margin:-19px}' +
    H + '.gc-m:not(.gc-bg) .ny-foot.gc-on i{animation:ny-pop 11s ease-out 1.5s infinite}' + H + '.gc-m:not(.gc-bg) .ny-foot.gc-on i+i{animation-duration:17s;animation-delay:6s}' +
    '@keyframes ny-pop{0%{transform:scale(.15);opacity:0}2%{opacity:1}9%{transform:scale(1);opacity:.9}14%,100%{transform:scale(1.12);opacity:0}}' +
    /* page change: the next page opens from the spot that was pressed (not the project window, not for "reduce motion") */
    '@media (prefers-reduced-motion:no-preference){' +
    H + ':not(.gc-vm)::view-transition-old(root){animation:ny-stay .6s linear both}' +
    H + ':not(.gc-vm)::view-transition-new(root){animation:ny-open .6s cubic-bezier(.3,.1,.2,1) both}}' +
    '@keyframes ny-stay{to{opacity:.55}}' +
    '@keyframes ny-open{from{clip-path:circle(0 at var(--hx,50%) var(--hy,40%))}to{clip-path:circle(150vmax at var(--hx,50%) var(--hy,40%))}}';

  /* ── the sparks: fine bright lines on the shared drawing sheet ── */
  var quick = false;
  function spark(x, y, vx, vy, life, col, wd, drag, g, tail){ var t = 0;
    return { step: function(dt, c){ t += dt; if (quick && life - t > .22) life = t + .22; if (t >= life) return false;
      var k = Math.exp(-drag * dt); vx *= k; vy = vy * k + g * dt; x += vx * dt; y += vy * dt;
      var a = 1 - t / life; a = a < .3 ? a / .3 * (Math.random() > .45 ? 1 : .35) : 1;   /* the end of a spark glitters */
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - vx * tail, y - vy * tail); c.lineTo(x, y); c.stroke(); } }; }
  function burst(st, x, y, r, kind){ var n = Math.round(Math.min(64, 22 + r / 3.2)), i, a, s, willow = kind === 'willow', ice = kind === 'ice';
    for (i = 0; i < n; i++) { a = (i + Math.random() * .7) / n * 6.2832; s = r * 2.5 * (willow ? .8 + Math.random() * .2 : .5 + Math.random() * .5);
      st.add(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, willow ? 1.5 + Math.random() * .7 : .95 + Math.random() * .55,
        ice ? (i % 3 ? ICE : PALE) : (i % 4 ? GOLD : PALE), i % 5 ? 1.15 : 1.6, 2.5, willow ? 75 : 38, willow ? .075 : .05)); } }
  /* a rocket: one thin line going up from the skyline, then the burst */
  function rocket(st, x0, y0, x1, y1, r, kind, then){ var t = 0, T = .55;
    return { step: function(dt, c){ t += dt; if (quick) return false; var k = Math.min(1, t / T), e = 1 - (1 - k) * (1 - k), x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, b = Math.max(0, e - .16);
      if (k >= 1) { burst(st, x1, y1, r, kind); if (then) then(); return false; }
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * (1 - k * .5); c.strokeStyle = PALE; c.lineWidth = 1.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); c.lineTo(x, y); c.stroke(); } }; }

  function yearNode(turning, api){ var y = api.year(), n = d.createElement('div'); n.className = 'ny-yr' + (turning ? '' : ' ny-on');
    var s = String(y), o = String(y - 1), cut = 0; while (cut < 4 && s[cut] === o[cut]) cut++;   /* only the digits that change turn over */
    n.innerHTML = '<span>' + s.slice(0, cut) + '</span><b><i>' + o.slice(cut) + '</i><i>' + s.slice(cut) + '</i></b>'; return n; }
  /* before midnight on December 31 the year turns over during the opening of a visit; from January 1, on later pages
     and for "reduce motion" it simply says the new year. state: 0 not decided, 1 waiting to turn, 2 turned */
  var state = 0;
  function waits(api){ var now = new Date(); if (now.getMonth() < 10 || api.calm || !api.first() || w.scrollY > 120) return false;
    try { return sessionStorage.getItem('gc_hol_open') !== 'newyear'; } catch (e) { return false; } }
  function turn(){ if (state === 2) return; state = 2; var yr = d.querySelector('.ny-yr'); if (!yr) return;
    yr.classList.add('ny-go', 'ny-on'); setTimeout(function(){ yr.classList.remove('ny-go'); }, 2600); }

  G.day('newyear', {
    css: css,
    hero: function(el, api){ if (!el.classList.contains('top2')) return null;
      if (!state) { state = waits(api) ? 1 : 2; if (state === 1) setTimeout(turn, 7000); }   /* whatever happens to the opening, the new year is what stays */
      return yearNode(state === 1, api); },
    footer: function(){ var n = d.createElement('div'); n.className = 'ny-foot'; n.innerHTML = '<i></i><i></i>'; return n; },
    opening: function(api){ var st = api.stage(), hero = d.querySelector(api.spa ? '#top' : '.hero'); if (!hero) return null;
      var R = hero.getBoundingClientRect(), yr = hero.querySelector('.ny-yr'), Y = yr && yr.getBoundingClientRect(), W = w.innerWidth, wide = W > 820 && api.spa;
      var x0 = wide ? R.left + R.width * .5 : 26, x1 = W - (wide ? 70 : 26), y0 = R.top + (wide ? 60 : 24), y1 = R.top + (wide ? R.height * .5 : 150), s = wide ? 1 : .56;
      var base = wide ? R.bottom - 110 : y1 + 120;
      var at = function(fx, fy){ return [x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy]; };
      var mid = Y ? [Y.left + Y.width * .5, Y.top + Y.height * .42] : at(.5, .4);
      var Q = [[.35, at(.1, .62), 105, ''], [.85, at(.86, .2), 70, 'ice'], [1.4, mid, 165, 'willow', turn], [2.3, at(.42, .1), 62, 'ice'], [2.75, at(.97, .78), 100, 'willow']], t = 0;
      if (!api.spa) Q = [[.3, at(.12, .5), 90, ''], [.9, at(.6, .2), 70, 'ice'], [1.5, at(.34, .35), 120, 'willow']];
      quick = false;
      st.add({ step: function(dt){ t += dt; if (quick) return false;
        while (Q.length && Q[0][0] <= t) { var q = Q.shift(), p = q[1]; st.add(rocket(st, p[0] + (Math.random() - .5) * 60 * s, Math.min(base, p[1] + 340 * s), p[0], p[1], q[2] * s, q[3], q[4])); }
        return Q.length > 0; } });
      return function(){ quick = true; turn(); setTimeout(function(){ quick = false; }, 500); }; },
    press: function(x, y, el, api){ var st = api.stage(), i, a, s; if (st.count() > 90) return;
      for (i = 0; i < 9; i++) { a = -Math.PI * (.08 + .84 * (i + Math.random() * .6) / 9); s = 130 + Math.random() * 120;
        st.add(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, .38 + Math.random() * .22, i % 3 ? GOLD : PALE, 1.2, 3.2, 260, .05)); } },
    change: function(x, y, api){ var st = api.stage(), i, a, s, n = 26;
      for (i = 0; i < n; i++) { a = (i + Math.random() * .6) / n * 6.2832; s = 620 + Math.random() * 520;
        st.add(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, .42 + Math.random() * .2, i % 3 ? GOLD : PALE, 1.2, 2.2, 0, .045)); } }
  });
})(window, document);
