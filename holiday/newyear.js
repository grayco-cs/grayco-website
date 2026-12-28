/* GrayCo website — New Year (December 28 to January 2; loaded on those days only, by the lines in <head>).
   Like the Christmas version the owner liked: the whole site takes the day's colors (night blue and gold), a patterned
   banner runs across the very top, a small star sits beside the logo and drawn gold and silver confetti falls gently over
   the whole page once per visit. New here: the banner counts down to midnight January 1 in Memphis (the head lines draw
   it, this file keeps it going), and on December 31 and January 1 fireworks go up over the top photo, calm most of the
   day, more around midnight; the last ten seconds are counted large over the photo, then the year arrives.
   Also: night over Memphis as one fine gold line (the river bridge, the Pyramid, downtown, a house) on the rule under the
   top photo and in the footer, a page change that opens from the spot that was pressed, a few sparks under a pressed
   button, a gold hairline on photos. Nothing here is a picture file or an emoji: line drawings, drawn pieces and a
   drawing sheet only. Nothing takes a tap. "Reduce motion" gets the same look standing still, with a countdown that
   changes once a minute. */
(function(w, d){
  'use strict';
  var G = w.GCHoliday; if (!G || !G.day) return;
  var GOLD = '#EBC56E', PALE = '#FFF3D0', ICE = '#C9D8FF', NIGHT = '#0C1030', h = d.documentElement;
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
    H + ' .top2 .wrap,' + H + ' main>.hero>.w{position:relative;z-index:2}' + H + ' main>.hero{position:relative}' +
    '.ny-sky{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}.ny-sky canvas{position:absolute;left:0;top:0;width:100%;height:min(100%,100vh)}' +
    /* on a phone the sheet is only the band of sky the shells use: less to draw, smooth on a slow phone */
    '@media (max-width:700px){.ny-sky canvas{height:min(100%,560px)}.ny-l canvas{height:min(100%,400px)}}' +
    /* December 31 and January 1: the top photo is a night sky */
    H + '.ny-live .top2::after{background:linear-gradient(90deg,rgba(8,11,36,.95) 0%,rgba(8,11,36,.82) 42%,rgba(8,11,36,.56) 100%),linear-gradient(0deg,rgba(8,11,36,.88),transparent 45%)}' +
    '.ny-sky.ny-still{background:' + RAYS + ' 12% 30px/62px no-repeat,' + RAYS + ' 36% 84px/32px no-repeat,' + RAYS + ' 4% 104px/24px no-repeat}' +
    '.ny-yr{position:absolute;right:max(22px,calc(50% - 640px));top:clamp(26px,7vh,70px);display:flex;font:800 clamp(72px,12.5vw,190px)/1 var(--display,"Archivo",sans-serif);font-variation-settings:"wdth" 63;letter-spacing:.01em;color:transparent;-webkit-text-stroke:1.2px ' + GOLD + ';opacity:.62;pointer-events:none;user-select:none;transition:opacity 1.2s ease-out}' +
    /* the year is here: filled; the last ten seconds: one large number, each arriving with a beat */
    '.ny-yr.ny-now{color:' + GOLD + ';opacity:.92}.ny-yr.ny-cnt{color:' + PALE + ';-webkit-text-stroke-width:0;opacity:1;font-size:clamp(150px,21vw,300px)}' +
    '.ny-l .ny-yr{opacity:0;top:14px;font-size:clamp(64px,9vw,120px)}.ny-l .ny-yr.ny-now.ny-pop,.ny-l .ny-yr.ny-cnt{opacity:.9}' +
    '.ny-yr span{display:block;transform-origin:100% 40%}.ny-cnt span{animation:ny-beat .9s cubic-bezier(.16,1,.3,1) both}.ny-pop span{animation:ny-here 1.6s cubic-bezier(.16,1,.3,1) both}' +
    '@keyframes ny-beat{from{transform:scale(1.5);opacity:0}30%{opacity:1}to{transform:none;opacity:.86}}' +
    '@keyframes ny-here{from{transform:scale(1.9);opacity:0}25%{opacity:1}to{transform:none}}' +
    '@media (max-width:820px){.ny-yr{top:18px;font-size:86px;-webkit-text-stroke-width:1px;opacity:.5}.ny-yr.ny-cnt{font-size:118px;top:6px}}' +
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

  /* ── sparks under a pressed button and at a page change: fine bright lines on the shared drawing sheet ── */
  function spark(x, y, vx, vy, life, col, wd, drag, g, tail){ var t = 0;
    return { step: function(dt, c){ t += dt; if (t >= life) return false;
      var k = Math.exp(-drag * dt); vx *= k; vy = vy * k + g * dt; x += vx * dt; y += vy * dt;
      var a = 1 - t / life; a = a < .3 ? a / .3 * (Math.random() > .45 ? 1 : .35) : 1;   /* the end of a spark glitters */
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - vx * tail, y - vy * tail); c.lineTo(x, y); c.stroke(); } }; }

  /* ── fireworks over the top photo: its own drawing sheet inside the photo, so it scrolls away with it. Rockets rise from
     the bottom edge and open as shells (round, ring, willow, crackling); the trails are what the sheet keeps of the last
     moments. It draws only while the photo is in sight and the page is in front, sleeps between rockets, and makes
     smaller shells when the phone is slow. ── */
  var SHADES = [[GOLD, PALE], [GOLD, '#FFD98A'], [ICE, '#FFFFFF'], ['#E8ECF5', ICE], ['#FF9E8A', PALE]];
  function Sky(node){
    var c = d.createElement('canvas'), x = c.getContext('2d'), P = [], raf = 0, tm = 0, W = 0, H0 = 0, R = 1, t0 = 0, T = 0, next = .7, idle = 0, q = 1, slow = 0,
      auto = false, queue = 0, seen = !w.IntersectionObserver, rnd = Math.random, RM = 2;
    node.insertBefore(c, node.firstChild);
    function size(){ var r = c.getBoundingClientRect(), cw, ch; R = Math.min(w.devicePixelRatio || 1, RM); W = r.width; H0 = r.height; cw = Math.round(W * R); ch = Math.round(H0 * R);
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } }
    function ok(){ return seen && !d.hidden && node.isConnected; }
    function wipe(){ x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); }
    function part(px, py, vx, vy, life, col, wd, drag, g, crk){ var t = 0;
      return function(dt){ t += dt;
        if (t >= life) { if (crk && P.length < 420) for (var i = 0; i < 2; i++) P.push(part(px, py, (rnd() - .5) * 110, (rnd() - .5) * 110, .16 + rnd() * .22, '#fff', 1, 4, 60)); return false; }
        var k = Math.exp(-drag * dt), ox = px, oy = py, a = 1 - t / life; vx *= k; vy = vy * k + g * dt; px += vx * dt; py += vy * dt;
        x.globalAlpha = a < .35 ? a / .35 * (rnd() > .4 ? 1 : .25) : 1; x.strokeStyle = col; x.lineWidth = wd;
        x.beginPath(); x.moveTo(ox, oy); x.lineTo(px, py); x.stroke(); }; }
    function flash(bx, by, r, col){ var t = 0;
      return function(dt){ t += dt; if (t > .2) return false; var g = x.createRadialGradient(bx, by, 0, bx, by, r);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,243,208,0)'); x.globalAlpha = (1 - t / .2) * .3; x.fillStyle = g; x.fillRect(bx - r, by - r, r * 2, r * 2); }; }
    function shell(bx, by, r){ var kind = rnd(), sh = SHADES[rnd() * SHADES.length | 0], v = r * 2.3, n, i, a, z, th, ca, sa;
      P.push(flash(bx, by, r * .5, sh[1]));
      if (kind < .24) { n = Math.round(44 * q);   /* willow: long gold threads that hang */
        for (i = 0; i < n; i++) { a = rnd() * 6.2832; z = Math.sqrt(rnd()) * v * .62; P.push(part(bx, by, Math.cos(a) * z, Math.sin(a) * z - 20, 1.9 + rnd() * 1, i % 5 ? GOLD : PALE, 1.05, 1.25, 46)); } }
      else if (kind < .4) { n = Math.round(42 * q); th = rnd() * 3.14; ca = Math.cos(th); sa = Math.sin(th);   /* ring, seen at an angle */
        for (i = 0; i < n; i++) { a = i / n * 6.2832; z = Math.cos(a) * v; a = Math.sin(a) * v * .42; P.push(part(bx, by, z * ca - a * sa, z * sa + a * ca, 1.1 + rnd() * .3, sh[0], 1.5, 2.3, 30)); }
        for (i = 0; i < 10 * q; i++) { a = rnd() * 6.2832; z = rnd() * v * .25; P.push(part(bx, by, Math.cos(a) * z, Math.sin(a) * z, .7 + rnd() * .3, sh[1], 1.2, 2.3, 30)); } }
      else { n = Math.round(76 * q);   /* round shell: a ball seen from the side, thicker at the rim; some crackle as they go out */
        for (i = 0; i < n; i++) { a = rnd() * 6.2832; z = Math.sqrt(1 - Math.pow(rnd(), 2)) * v * (.92 + rnd() * .16);
          P.push(part(bx, by, Math.cos(a) * z, Math.sin(a) * z, 1.05 + rnd() * .6, i % 4 ? sh[0] : sh[1], i % 6 ? 1.3 : 1.9, 2.3, 34, kind > .8 && i % 3 === 0)); }
        if (kind < .62) for (i = 0; i < n / 3; i++) { a = rnd() * 6.2832; z = (.25 + rnd() * .2) * v; P.push(part(bx, by, Math.cos(a) * z, Math.sin(a) * z, .8 + rnd() * .4, PALE, 1.2, 2.3, 34)); } } }
    function rocket(sx, tx, ty, r){ var t = 0, D = .85 + rnd() * .35, px = sx, py = H0 + 4, ph = rnd() * 6;
      return function(dt){ t += dt; var k = Math.min(1, t / D), e = 1 - (1 - k) * (1 - k), nx = sx + (tx - sx) * k + Math.sin(ph + k * 9) * 2.2 * (1 - k), ny = H0 + 4 - (H0 + 4 - ty) * e;
        x.globalAlpha = (.85 - k * .45) * Math.min(1, k * 5); x.strokeStyle = PALE; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
        if (rnd() < .3) P.push(part(nx, ny, (rnd() - .5) * 26, 20 + rnd() * 40, .25 + rnd() * .25, GOLD, 1, 2, 80));
        px = nx; py = ny; if (k >= 1) { shell(tx, ty, r); return false; } }; }
    /* where shells open: beside the words on a computer, in the band above them on a phone; smaller on the pages whose top is all words */
    function launch(){ if (P.length > 380) return; var ph = W < 700, low = node.classList.contains('ny-l'), hh = H0,
        tx = W * (ph ? .14 + rnd() * .72 : .46 + rnd() * .5), ty = low ? 30 + rnd() * 150 : ph ? 26 + rnd() * hh * .3 : hh * (.12 + rnd() * .4);
      P.push(rocket(tx + (rnd() - .5) * W * .12, tx, ty, low ? 40 + rnd() * 34 : ph ? 54 + rnd() * 44 : 104 + rnd() * 92)); }
    function frame(now){ raf = 0; if (!ok()) { P.length = 0; wipe(); return; }
      var dt = Math.min(.05, Math.max(0, (now - t0) / 1000)), i, s; t0 = now; T += dt;
      if (dt > .03) { if (++slow > 24) { q = Math.max(.4, q * .8); slow = 0; if (q < .55 && RM > 1) { RM = 1; size(); } } } else if (slow) slow--;   /* a slow phone: fewer sparks first, then a lighter sheet */
      x.setTransform(R, 0, 0, R, 0, 0); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1 - Math.exp(-dt * 6.5); x.fillStyle = '#000'; x.fillRect(0, 0, W, H0);
      x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      for (i = P.length - 1; i >= 0; i--) if (P[i](dt) === false) P.splice(i, 1);
      if ((auto || queue > 0) && T >= next) { s = G.ny()[1];
        if (queue > 0) { queue--; launch(); next = T + .22 + rnd() * .34; }
        else if (s > 0 && s <= 7) next = T + .5;   /* the sky holds its breath for the count */
        else { launch(); i = s <= 600 && s > -3600; if (i && rnd() < .3) launch(); next = T + (i ? .8 + rnd() * 1.1 : 2.6 + rnd() * 2.6); } }
      if (!P.length) { idle += dt; if (idle > .7) { wipe(); if (auto || queue > 0) { i = Math.max(0, next - T) * 1000; T = next; tm = setTimeout(function(){ tm = 0; go(); }, i); } return; } } else idle = 0;
      raf = requestAnimationFrame(frame); }
    function go(){ if (raf || tm || !ok()) return; size(); idle = 0; t0 = performance.now(); raf = requestAnimationFrame(frame); }
    if (w.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; go(); }).observe(node);
    d.addEventListener('visibilitychange', go);
    w.addEventListener('resize', function(){ if (raf) size(); });
    return { auto: function(v){ auto = v; if (v) go(); }, salvo: function(n){ queue += n; next = Math.min(next, T + .3); if (tm) { clearTimeout(tm); tm = 0; } go(); } };
  }

  /* ── the gentle pass over the whole page: gold and silver confetti (strips, squares, dots, small stars), drawn ── */
  var endFall = null;
  function confetti(api){ var a = d.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;   /* never over someone typing */
    var G1 = 'linear-gradient(135deg,#FFF3D0,#EBC56E 45%,#B8862B)', S1 = 'linear-gradient(135deg,#fff,#C9D2E6 50%,#8E9AB8)';
    endFall = api.fall(w.innerWidth < 700 ? 26 : 44, function(i, el){ var k = i % 4, z = k === 0 ? [13, 5] : k === 1 ? [7, 7] : k === 2 ? [6, 6] : [12, 12];
      el.style.cssText += ';width:' + z[0] + 'px;height:' + z[1] + 'px;background:' + (i % 3 ? G1 : S1) + (k === 2 ? ';border-radius:50%' : k === 3 ? ';clip-path:' + STAR : ';border-radius:1px') + (k < 3 ? ';box-shadow:0 0 0 .5px rgba(90,66,12,.3)' : ''); }, 12.5); }

  /* ── the year over the top photo; the count; the moment ── */
  var sky = null, skyNode = null, last = null, tmr = 0, wired = false;
  function yr(){ return skyNode && skyNode.isConnected ? skyNode.querySelector('.ny-yr') : null; }
  function show(cls, text){ var n = yr(); if (!n) return; n.className = 'ny-yr ' + cls; n.innerHTML = '<span>' + text + '</span>'; }
  function moment(api, a){ show('ny-now ny-pop', a[0]); if (sky) sky.salvo(12); confetti(api); }
  /* once a second while the page is in front (once a minute for "reduce motion"): the banner's countdown, the fireworks
     of December 31 and January 1 (Memphis time), the last ten seconds, the moment itself */
  function second(api){ tmr = 0; if (d.hidden) return; G.tick();
    var a = G.ny(), s = a[1], live = s <= 86400 && s > -86400, ms = Date.now();
    h.classList.toggle('ny-live', live);
    if (!api.calm) { if (sky) sky.auto(live);
      if (s > 0 && s <= 10) show('ny-cnt', s);
      if (last !== null && last > 0 && s <= 0 && s > -20) moment(api, a); }
    else if (skyNode) skyNode.classList.toggle('ny-still', live);
    if (s <= 0 && last !== null && last > 0 && api.calm) show('ny-now', a[0]);
    last = s; tmr = setTimeout(function(){ second(api); }, (api.calm ? 60000 - ms % 60000 : 1000 - ms % 1000) + 15); }

  G.day('newyear', {
    css: css,
    hero: function(el, api){ var a = G.ny(), n = d.createElement('div'), y = d.createElement('div'); n.className = 'ny-sky' + (el.classList.contains('top2') ? '' : ' ny-l');
      y.className = 'ny-yr' + (a[1] > 0 ? '' : ' ny-now'); y.innerHTML = '<span>' + a[0] + '</span>'; n.appendChild(y);
      skyNode = n; sky = api.calm ? null : Sky(n); last = null;
      if (!wired) { wired = true; d.addEventListener('visibilitychange', function(){ if (!d.hidden && !tmr) second(api); }); }
      clearTimeout(tmr); second(api);
      return n; },
    footer: function(){ var n = d.createElement('div'); n.className = 'ny-foot'; n.innerHTML = '<i></i><i></i>'; return n; },
    /* once per visit: the confetti falls; before December 31 three rockets go up over the top photo as well */
    opening: function(api){ var s = G.ny()[1]; confetti(api); if (sky && !(s <= 86400 && s > -86400)) sky.salvo(3);
      return function(typing){ if (typing && endFall) endFall(); }; },
    press: function(x, y, el, api){ var st = api.stage(), i, a, s; if (st.count() > 90) return;
      for (i = 0; i < 9; i++) { a = -Math.PI * (.08 + .84 * (i + Math.random() * .6) / 9); s = 130 + Math.random() * 120;
        st.add(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, .38 + Math.random() * .22, i % 3 ? GOLD : PALE, 1.2, 3.2, 260, .05)); } },
    change: function(x, y, api){ var st = api.stage(), i, a, s, n = 26;
      for (i = 0; i < n; i++) { a = (i + Math.random() * .6) / n * 6.2832; s = 620 + Math.random() * 520;
        st.add(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, .42 + Math.random() * .2, i % 3 ? GOLD : PALE, 1.2, 2.2, 0, .045)); } }
  });
})(window, document);
