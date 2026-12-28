// The Memphis line: one fine line drawing of the city (the Hernando de Soto bridge with its double arch, the Pyramid,
// downtown, a house with the roof of the GrayCo logo). It stands on the rule under the top section of every page and,
// quieter, in the footer, all year. landing/motion.mjs adds SKY_CSS and SKY_JS to the shared motion code (so index.html
// carries them word for word and the landing pages get them through landing/template.mjs); SKY_TAG is the markup.
//
// The drawing is a MASK, not a picture: the line has whatever color the place gives it, so a holiday only recolors it.
//   dark places (top photo, landing top, footer): --sky (the line) and --sky-hi (the light that glides along it)
//   light places (the page tops on paper):        --sky-l and --sky-l-hi
// Without them the line is paper white (ink on paper) and the light is the day's accent color, so every holiday that sets
// the site colors has it in its colors already. A day with its own gold reads --hHi (New Year).
// A holiday file must not draw the city itself. New Year did before this file existed: until its file says it uses the
// shared line (class gc-sky1 on <html>), the shared line stays away on those days, so the city never shows twice.
//
// Motion (only with class gc-m on <html>, so never for "reduce motion"): the line is drawn once, from the river to the
// house, when it first comes into sight; then a soft light glides along it every 11 seconds (13 in the footer) with a small
// glint on the tallest spire. Only transform, opacity and clip-path move. Out of sight or in a background tab: nothing runs.

const path = (d, w) => `<path vector-effect="non-scaling-stroke" stroke-width="${w || 1.1}" d="${d}"/>`;
export const SKY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' +
  /* the river bridge: deck, three piers, two arches, each with an upper and a lower chord */
  path('M0 97H484M64 97V120M250 97V120M436 97V120M64 104Q157 -54 250 104Q343 -54 436 104M64 104Q157 -24 250 104Q343 -24 436 104') +
  /* hangers, and the water under it */
  path('M110 97V56M134 97V44M157 97V40M180 97V44M204 97V56M296 97V56M320 97V44M343 97V40M366 97V44M390 97V56M18 113q7-4 14 0t14 0M142 115q7-4 14 0t14 0M318 112q7-4 14 0t14 0', .8) +
  /* the Pyramid */
  path('M500 120L566 42L632 120M566 42L590 120') +
  /* downtown: a stepped old tower, the slab with the box on its roof, the tower with the pointed crown and spire, the rest */
  path('M654 120V93H676V78H682V62H700V78H706V92H712V30H718V22H732V30H738V70H752V44L768 20V6V20L784 44V64H790V52H822V80H836V66H858V88H872V74H896V98H910V120') +
  /* a house: the logo's roof (long eaves, chimney, the second gable behind), walls, door */
  path('M986 98L1058 50L1130 98M1084 67L1104 53L1168 97M1010 82V60H1024V73M1002 120V88M1116 120V89M1152 120V87M1048 120V98H1068V120') +
  '</svg>';
const URL = 'url("data:image/svg+xml,' + SKY_SVG.replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23') + '")';

/* one empty piece, hidden from screen readers: <i> is the line, the light and the glint are drawn by CSS */
export const SKY_TAG = '<div class="gc-sky" aria-hidden="true"><i></i></div>';

export const SKY_CSS = `/* the Memphis line (landing/skyline.mjs) */
:root{--sky-m:${URL}}
.gc-sky{position:absolute;right:0;bottom:0;width:min(100%,680px);aspect-ratio:10/1;pointer-events:none;--sk:var(--sky,var(--hHi,rgba(246,245,241,.6)));--sl:var(--sky-hi,#FFD2B8)}
@supports (color:color-mix(in srgb,red,blue)){.gc-sky{--sl:var(--sky-hi,color-mix(in srgb,var(--accent) 42%,#fff))}}
.gc-sky>i{position:absolute;inset:0;overflow:hidden;background:var(--sk);-webkit-mask:var(--sky-m) 0 0/100% 100% no-repeat;mask:var(--sky-m) 0 0/100% 100% no-repeat}
@supports not ((-webkit-mask-size:1px) or (mask-size:1px)){.gc-sky{display:none}}
html[data-holiday=newyear]:not(.gc-sky1) .gc-sky{display:none}
/* where it stands: on the rule under the home page's top, on the rule under the other pages' tops, in the footers; its height
   (a tenth of its width) stays under the free space there (page top 28 to 44 px = 3vw, footer 24 to 40), so it meets no words */
.top2 .gc-sky{position:relative;margin:calc(40px - min(8.8%,32px)) 0 0 auto;width:min(88%,320px)}
.top2 .gc-sky+.tr2{margin-top:0}.top2 .gc-sky+.tr2.rise2{animation-delay:.32s}
.page-hero>.gc-sky{right:max(20px,calc(50% - 640px));width:min(66%,clamp(240px,27vw,400px));--sk:var(--sky-l,var(--ink));--sl:var(--sky-l-hi,var(--accent))}
.page-hero>.gc-sky>i{opacity:.55}
footer .wm-row{position:relative}footer .gc-sky{width:min(58%,clamp(210px,27vw,560px));opacity:.5}
main>.hero>.gc-sky,body>footer>.gc-sky{right:max(16px,calc(50% - 544px));width:min(86%,420px)}
body>footer{position:relative}body>footer>.gc-sky{width:min(70%,420px)}
/* drawn once from the river to the house, then a soft light glides along it now and then */
.gc-m .gc-sky:not(.sk-d)>i{clip-path:inset(0 100% 0 0)}
.gc-m .gc-sky.sk-d>i{animation:sk-draw 2.2s cubic-bezier(.4,.1,.25,1) .45s backwards}
.gc-m .gc-still .gc-sky.sk-d>i{animation:none}
.gc-m .gc-sky>i::after{content:"";position:absolute;top:0;bottom:0;left:0;width:26%;background:linear-gradient(90deg,transparent,var(--sl) 50%,transparent);opacity:0;transform:translateX(-100%)}
.gc-m .gc-sky::after{content:"";position:absolute;left:64%;top:5%;width:9px;height:9px;margin:-4.5px;background:var(--sl);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);opacity:0}
.gc-m:not(.gc-bg) .gc-sky.sk-on>i::after{animation:sk-glide 11s linear 4.2s infinite}
.gc-m:not(.gc-bg) .gc-sky.sk-on::after{animation:sk-glint 11s ease-out 4.2s infinite}
.gc-m:not(.gc-bg) footer .gc-sky.sk-on>i::after,.gc-m:not(.gc-bg) footer .gc-sky.sk-on::after{animation-duration:13s}
@keyframes sk-draw{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@keyframes sk-glide{0%{transform:translateX(-100%);opacity:0}5%{opacity:.85}31%{opacity:.85}36%,100%{transform:translateX(385%);opacity:0}}
@keyframes sk-glint{0%,19%{transform:scale(.2);opacity:0}22.5%{transform:scale(1) rotate(45deg);opacity:.8}27%,100%{transform:scale(.2) rotate(90deg);opacity:0}}
@media (min-width:1024px){.top2 .gc-sky{width:400px;margin-top:0}}
@media (min-width:1180px){footer .wm-row .gc-sky{width:560px}}
@media (min-width:1280px){.top2 .gc-sky{width:680px;margin-top:-28px}}
/* the thank-you after a form: the line once more, small, under the words (not where the top's own line is right below) */
.gc-ok::after{content:"";display:block;width:min(100%,220px);aspect-ratio:10/1;margin-top:12px;background:var(--ink);opacity:.5;-webkit-mask:var(--sky-m) 0 0/100% 100% no-repeat;mask:var(--sky-m) 0 0/100% 100% no-repeat}
@supports not ((-webkit-mask-size:1px) or (mask-size:1px)){.gc-ok::after{display:none}}
main>.hero .gc-ok::after{display:none}
.gc-m .gc-ok::after{animation:sk-draw 1.6s cubic-bezier(.4,.1,.25,1) .7s backwards}
@media print{.gc-sky{display:none}}
`;

/* in the shared script: sky() is called by gcScan, so a part of the page that is written again is found again */
export const SKY_JS = `/* the Memphis line: drawn when it first comes into sight; its light moves only while it is in sight and the page is in front */
var so=null;function sky(){if(!so)so=new IntersectionObserver(function(es){es.forEach(function(e){var c=e.target.classList;c.toggle('sk-on',e.isIntersecting);if(e.isIntersecting)c.add('sk-d')})});
d.querySelectorAll('.gc-sky:not([data-sk])').forEach(function(el){el.setAttribute('data-sk','');so.observe(el)})}
d.addEventListener('visibilitychange',function(){h.classList.toggle('gc-bg',d.hidden)});
`;
