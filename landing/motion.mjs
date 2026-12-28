// Motion shared by every page: "the layout line". A job starts with a snapped line and is built up from it, so a line
// draws itself and headings, cards and pictures come up from it; a page change is the same line under the header.
// index.html carries CORE_HEAD, CORE_CSS and CORE_JS word for word (tests/motion.test.mjs checks it); the landing
// pages get them from here through landing/template.mjs.
// Rules: nothing is hidden unless the head script ran and motion is welcome (class gc-m on <html>); only transform,
// opacity and clip-path move; "reduce motion" gets a short plain fade between pages and nothing else.

import { SKY_CSS, SKY_JS } from './skyline.mjs';

/* in <head>, before anything is drawn */
export const CORE_HEAD = `(function(d,w){var h=d.documentElement,own=0;
try{own=(w.navigation&&navigation.activation&&navigation.activation.from)||d.referrer.indexOf(location.origin+'/')===0}catch(e){}
w.__gcOwn=!!own;
/* coming from one of our own pages: hold the first paint until the page is drawn, so the change is clean */
if(own&&d.head){var l=d.createElement('link');l.rel='expect';l.href='#gc-end';l.setAttribute('blocking','render');d.head.appendChild(l)}
if(w.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
h.classList.add('gc-m');
try{if(!sessionStorage.getItem('gc_open')){sessionStorage.setItem('gc_open','1');h.classList.add('gc-first')}}catch(e){}
if(own)h.classList.add('gc-go');
setTimeout(function(){if(!w.__gcMotion)h.classList.remove('gc-m','gc-first')},4000);
setTimeout(function(){var t=d.getElementById('top');if(t)t.classList.add('gc-still');h.classList.remove('gc-first','gc-go')},2400);
})(document,window);`;

export const CORE_CSS = `
:root{--gE:cubic-bezier(.2,.7,.2,1);--gX:cubic-bezier(.16,1,.3,1)}
@view-transition{navigation:auto}
@keyframes gc-up{from{transform:translateY(100%);clip-path:inset(0 0 100% 0)}to{transform:none;clip-path:inset(0)}}
@keyframes gc-rise{from{transform:translateY(108%)}}
@keyframes gc-set{from{opacity:0;transform:translateY(18px)}}
@keyframes gc-fade{from{opacity:0}}
@keyframes gc-pic{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
@keyframes gc-zoom{from{transform:scale(1.14)}}
@keyframes gc-draw{from{transform:scaleX(0)}}
@keyframes gc-snap{0%{transform:scaleX(0)}42%,64%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes gc-tape{0%{transform:scaleX(0);transform-origin:0 50%}45%{transform:scaleX(1);transform-origin:0 50%}55%{transform:scaleX(1);transform-origin:100% 50%}100%{transform:scaleX(0);transform-origin:100% 50%}}
@keyframes gc-chk{from{stroke-dashoffset:26}}
.gc-m [data-b]:not(.gb){opacity:0}
.gc-m [data-b=line]:not(.gb){opacity:1}
.gc-m [data-b=up].gb{animation:gc-up .7s var(--gX) calc(var(--i,0)*60ms + 60ms) backwards}
.gc-m [data-b=set].gb{animation:gc-set .6s var(--gE) calc(var(--i,0)*60ms) backwards}
.gc-m [data-b=pic].gb{animation:gc-pic .85s var(--gX) calc(var(--i,0)*60ms) backwards}
.gc-m [data-b=pic].gb img{animation:gc-zoom 1.15s var(--gX) calc(var(--i,0)*60ms) backwards}
.gc-m [data-b=line]{position:relative;border-top-color:transparent}
.gc-m [data-b=line]::after{content:"";position:absolute;left:0;right:0;top:-2px;height:2px;background:var(--ink);transform:scaleX(0);transform-origin:0 50%;pointer-events:none}
.gc-m [data-b=line].gb::after{transform:none;transition:transform 1s var(--gX)}
.gc-m .gb.gb0,.gc-m .gb.gb0 img{animation:none}.gc-m [data-b=line].gb0::after{transition:none}
@media print{.gc-m [data-b]{opacity:1!important}}
/* a page change: the old page lifts off, the line runs under the header, the new page comes up */
::view-transition-old(root){animation:gc-vo .2s ease-in both}
::view-transition-new(root){animation:gc-vn .5s var(--gE) .06s both}
@keyframes gc-vo{to{opacity:0;transform:translateY(-8px)}}@keyframes gc-vn{from{opacity:0;transform:translateY(14px)}}
::view-transition-group(gc-pic){animation-duration:.7s;animation-timing-function:var(--gX)}
::view-transition-old(gc-pic),::view-transition-new(gc-pic){width:100%;height:100%;object-fit:cover}
::view-transition-group(gc-nav),::view-transition-group(gc-bar){z-index:5}
::view-transition-new(gc-veil):only-child{animation:gc-fade .5s ease-out .12s both}
::view-transition-new(gc-hero):only-child{animation:gc-vn .55s var(--gE) .2s both}
::view-transition-old(gc-hero):only-child,::view-transition-old(gc-veil):only-child{animation:gc-vo .18s ease-in both}
.gc-go .nav::after,.gc-go .top::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:3px;background:var(--accent);animation:gc-tape .95s var(--gX) both;pointer-events:none}
@media (prefers-reduced-motion:reduce){
::view-transition-group(*){animation:none}
::view-transition-old(*),::view-transition-old(root){animation:gc-fade .15s linear reverse both}
::view-transition-new(*),::view-transition-new(root){animation:gc-fade .15s linear both}
}
/* small answers: a button gives under the finger, the thank-you is ticked off */
.gc-m .btn,.gc-m .b2,.gc-m .bar a,.gc-m .callbar a,.gc-m .ico,.gc-m .top .ph{transition:transform .18s var(--gE),background-color .2s,color .2s,border-color .2s}
.gc-m .btn:active,.gc-m .b2:active,.gc-m .ico:active,.gc-m .top .ph:active{transform:scale(.96)}
.gc-m .bar a:active,.gc-m .callbar a:active{transform:scale(.98)}
.gc-m input,.gc-m select,.gc-m textarea{transition:background-color .2s,border-color .2s}
.gc-ok{position:relative;padding:12px 0 0 34px;margin-top:14px;color:var(--ink);font-weight:600;font-size:15px}
.gc-ok::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:var(--accent);transform-origin:0 50%}
.gc-chk{position:absolute;left:0;top:11px;width:24px;height:24px;fill:none;stroke:var(--accent);stroke-width:3;stroke-linecap:square;stroke-dasharray:26}
.gc-m .gc-ok{animation:gc-set .5s var(--gE) backwards}.gc-m .gc-ok::before{animation:gc-draw .7s var(--gX) backwards}.gc-m .gc-chk{animation:gc-chk .5s ease-out .3s backwards}
` + SKY_CSS;

/* at the end of <body>: reveals on scroll, the picture that grows into the next page, the thank-you tick */
export const CORE_JS = `(function(w,d){var h=d.documentElement,io=null,seen=false;
function show(el,i){el.style.setProperty('--i',i);el.classList.add('gb');if(w.gcShown)w.gcShown(el)}
/* a picture waits for its file (0.7 s at most), so the photo is uncovered and not an empty frame */
function ready(el,i){var im=el.getAttribute('data-b')==='pic'&&(el.tagName==='IMG'?el:el.querySelector('img'));
if(!im||(im.complete&&im.naturalWidth)){show(el,i);return}
var done=0,f=function(){if(!done){done=1;show(el,0)}};im.addEventListener('load',f,{once:true});im.addEventListener('error',f,{once:true});setTimeout(f,700)}
` + SKY_JS + `/* what is above the screen, or waits to the side in a row that is swiped, is simply there */
/* gcScan({line:'…',up:'…',set:'…',pic:'…'}): mark what gets built; safe to call again after the page is drawn again */
w.gcScan=function(map){if(!h.classList.contains('gc-m')||!w.IntersectionObserver)return;
sky();
if(!io)io=new IntersectionObserver(function(es){var i=0;es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);ready(e.target,Math.min(i++,4))}else if(e.boundingClientRect.height&&(e.boundingClientRect.bottom<0||(e.rootBounds&&e.boundingClientRect.left>=e.rootBounds.width))){io.unobserve(e.target);e.target.classList.add('gb','gb0')}})},{rootMargin:'0px 0px -40px 0px'});
var fresh=[],vh=w.innerHeight,k;
for(k in map)d.querySelectorAll(map[k]).forEach(function(el){if(!el.hasAttribute('data-b')){el.setAttribute('data-b',k);fresh.push(el)}});
if(seen){var r=fresh.map(function(el){return !!el.offsetParent&&el.getBoundingClientRect().top<vh});fresh.forEach(function(el,i){if(r[i]){el.classList.add('gb','gb0');fresh[i]=null}})}
fresh.forEach(function(el){if(el)io.observe(el)});seen=true;w.__gcMotion=1};
/* a page that opens where the visitor left it (Back, reload): what is on screen is simply there, no second entrance */
w.gcSettle=function(){if(!io)return;var l=[].slice.call(d.querySelectorAll('[data-b]:not(.gb)')),vh=w.innerHeight,r=l.map(function(el){return !!el.offsetParent&&el.getBoundingClientRect().top<vh});l.forEach(function(el,i){if(r[i]){io.unobserve(el);el.classList.add('gb','gb0')}})};
/* the picture that was tapped keeps its name across the page change, so it grows into the next page's top picture */
function mark(im){d.querySelectorAll('[style*="view-transition-name"]').forEach(function(x){x.style.viewTransitionName=''});if(im)im.style.viewTransitionName='gc-pic'}
w.gcMark=mark;
/* a tap while the page is still changing: the browser swallows it, so the change ends at once and the tap counts ("Call now" always works) */
var vt=null,tapT=0;
w.gcVT=function(t){vt=t;var f=function(){if(vt===t)vt=null};t.finished.then(f,f);t.ready.catch(function(){})};
d.addEventListener('pointerdown',function(){if(vt){tapT=Date.now();vt.skipTransition()}},true);
d.addEventListener('click',function(e){if(e.target!==h||!e.isTrusted||Date.now()-tapT>1500)return;tapT=0;var n=0;
(function f(){var x=d.elementFromPoint(e.clientX,e.clientY),c=x&&x.closest('a,button,input,select,textarea,label,summary');if(c){if(c.matches('input,select,textarea'))c.focus();c.click()}else if((!x||x===h)&&n++<6)setTimeout(f,16)})()},true);
d.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="/"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var b=a.matches('.t2')?a:a.closest('.svc'),im=b&&b.querySelector('img');if(!im||!im.naturalWidth)return;if(w.innerWidth>900)mark(im);   /* on a phone it would only show a meaningless crop */
try{var m=JSON.parse(sessionStorage.getItem('gc_hp')||'{}');m[a.pathname]=im.currentSrc||im.src;sessionStorage.setItem('gc_hp',JSON.stringify(m))}catch(x){}},true);
w.addEventListener('pagereveal',function(e){if(!e.viewTransition)return;w.gcVT(e.viewTransition);var hp=d.querySelector('.hero .hpic'),a=w.navigation&&navigation.activation,im=null;
if(hp){if(!(hp.complete&&hp.naturalWidth))hp.style.viewTransitionName='none'}
else if(w.innerWidth>900&&a&&a.from&&a.navigationType==='traverse'){var p=new URL(a.from.url).pathname,vh=w.innerHeight;
d.querySelectorAll('a[href="'+p+'"]').forEach(function(x){var b=x.matches('.t2')?x:x.closest('.svc'),i=b&&b.querySelector('img'),r=i&&i.getBoundingClientRect();if(i&&!im&&r.bottom>0&&r.top<vh&&i.complete&&i.naturalWidth)im=i});mark(im)}
e.viewTransition.finished.then(function(){mark(null)},function(){})});
/* the thank-you after a form is sent: a line, a tick that draws itself */
var CHK='<svg class="gc-chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>';
w.gcForms=function(){d.querySelectorAll('[role=status]').forEach(function(m){if(m.__gc)return;m.__gc=1;
new MutationObserver(function(){var ok=/^(Thank you|We already have)/.test(m.textContent||'');
if(ok&&!m.querySelector('.gc-chk')){m.classList.add('gc-ok');m.insertAdjacentHTML('afterbegin',CHK);var o=m.getBoundingClientRect().bottom-(w.innerHeight-90);if(o>0)w.scrollBy({top:o+20,behavior:h.classList.contains('gc-m')?'smooth':'auto'})}else if(!ok)m.classList.remove('gc-ok')}).observe(m,{childList:true})})};
w.gcForms();
})(window,document);`;

/* ── the landing pages only (landing/template.mjs) ── */
export const LAND_CSS = `
.top{view-transition-name:gc-nav}.bar{view-transition-name:gc-bar}
/* the header here differs from the menu pages' one: the old one is gone before the new one comes, no double picture */
@media (prefers-reduced-motion:no-preference){::view-transition-old(gc-nav){animation:gc-fade .1s linear reverse both}::view-transition-new(gc-nav){animation:gc-fade .18s linear .08s both}}
.hero{position:relative;overflow:hidden}.hero>.w{position:relative;view-transition-name:gc-hero}
.hero .hpic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;view-transition-name:gc-pic}
.hero .hveil{position:absolute;inset:0;view-transition-name:gc-veil;background:linear-gradient(90deg,color-mix(in srgb,var(--ink) 95%,transparent),color-mix(in srgb,var(--ink) 84%,transparent) 48%,color-mix(in srgb,var(--ink) 46%,transparent)),linear-gradient(0deg,color-mix(in srgb,var(--ink) 80%,transparent),transparent 55%)}
@media (max-width:900px){.hero .hpic,.hero .hveil{view-transition-name:none}.hero .hveil{background:linear-gradient(180deg,color-mix(in srgb,var(--ink) 80%,transparent),color-mix(in srgb,var(--ink) 93%,transparent) 42%,var(--ink) 78%)}}
.hero h1{position:relative}
.gc-first .hero h1::after{content:"";position:absolute;left:0;bottom:-9px;width:min(100%,560px);height:2px;background:var(--accent);transform-origin:0 50%;animation:gc-snap 1.15s var(--gX) both}
.gc-m .steps div{border-top-color:transparent;position:relative}
.gc-m .steps div::after{content:"";position:absolute;left:0;right:0;top:-3px;height:3px;background:var(--accent);transform:scaleX(0);transform-origin:0 50%}
.gc-m .steps div.gb::after{transform:none;transition:transform .9s var(--gX) calc(var(--i,0)*70ms)}
.pw{overflow:hidden}
.gc-m .it,.gc-m .links a{transition:transform .25s var(--gE),border-color .2s}
@media (hover:hover){.gc-m a.it:hover,.gc-m .links a:hover{transform:translateY(-2px);border-color:var(--ink)}}
.gc-m details p{animation:gc-set .35s var(--gE)}
`;
/* right after the hero opens: the picture the visitor tapped on our own page (already in the browser, so it costs
   nothing); a visitor who lands here directly gets the plain, fastest page */
export const LAND_HERO = `(function(){try{var u=window.__gcOwn&&JSON.parse(sessionStorage.getItem('gc_hp')||'{}')[location.pathname];if(!u)return;var s=document.currentScript,p=s.parentNode,i=new Image();i.className='hpic';i.alt='';i.decoding='sync';i.src=u;i.onerror=function(){i.remove()};var v=document.createElement('i');v.className='hveil';p.insertBefore(v,s);p.insertBefore(i,v)}catch(e){}})();`;
export const LAND_JS = `gcScan({up:'h2.s',set:'.form,.grid>.it,.pj figcaption,details,.steps>div,section .links,.facts',pic:'.pw'});`;
