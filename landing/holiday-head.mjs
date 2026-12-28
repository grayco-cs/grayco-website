// Holidays, the part every page carries in <head> (index.html has HOL_HEAD word for word, tests/holiday.test.mjs checks it;
// the landing pages get it through landing/template.mjs).
// On a normal day it decides "no holiday" and that is all: nothing is loaded, nothing is changed.
// On a holiday it sets the day's colors and the banner BEFORE the first paint (no flash of the normal colors, no jump when
// the banner arrives) and asks for two small files that never hold up the page: /holiday.js (the shared part) and the day's
// own file in /holiday/. The CRM's switches (off, words, other dates: 📣 Marketing → 🌐 Website → 🎄 Holiday themes) are
// remembered from the last visit, so they too are right from the first paint.
// A day: [name, dates for year y, banner words, ink, accent, tint, own file (none = classic), first-paint extras].
export const HOL_HEAD = String.raw`(function(w,d){if(w.GCHoliday)return;var h=d.documentElement,cur='',txt='',st=null,ban=null,got={},over={},age=0,q='';
function p2(n){return(n<10?'0':'')+n}
function ymd(t){return t.getFullYear()+'-'+p2(t.getMonth()+1)+'-'+p2(t.getDate())}
function day(y,m,a){return new Date(y,m-1,a,12)}
function add(t,n){var x=new Date(t.getTime());x.setDate(x.getDate()+n);return x}
function nth(y,m,o,n){var t=day(y,m,1);while(t.getDay()!==o)t=add(t,1);return add(t,7*(n-1))}
function last(y,m,o){var t=day(y,m+1,0);while(t.getDay()!==o)t=add(t,-1);return t}
function one(f){return function(y){var t=f(y);return[t,t]}}
var B='#gcHoliday{background:',US=B+'linear-gradient(90deg,#b22234 0 33%,#0a3161 33% 67%,#b22234 67%)}',N='html[data-holiday=newyear]';
var CAL={
newyear:['New Year',function(y){return[day(y-1,12,28),day(y,1,4)]},'Happy New Year from all of us at GrayCo!','#0C1030','#8F6508','8,11,36','newyear',
N+'{--hHi:#EBC56E;--dark-2:#161C4C}'+N+' .top2 h1 em{color:var(--hHi)}'+N+' .top2 .k2,'+N+' .hero .kick{color:#E9D9A6}'+N+' .top2 .b2.o,'+N+' .hero .btn.o,'+N+' .callbar a:first-child,'+N+' .bar a:first-child{background:var(--hHi);color:#0C1030}'+N+' #gcHoliday{color:#F3DFA2}'],
memorial:['Memorial Day',one(function(y){return last(y,5,1)}),'This Memorial Day we honor those who gave everything for our country.','#0a3161','#b22234','10,30,72','',US],
july4:['4th of July',function(y){return[day(y,7,1),day(y,7,7)]},'Happy 4th of July from GrayCo Construction Services!','#0a3161','#b22234','10,30,72','',US],
labor:['Labor Day',one(function(y){return nth(y,9,1,1)}),'Happy Labor Day — thank you to every tradesperson who builds this country.','#0a3161','#b22234','10,30,72','',US],
halloween:['Halloween',function(y){return[day(y,10,27),day(y,11,1)]},'Happy Halloween from GrayCo!','#3b0764','#ea580c','32,6,52','',B+'#1c0533;color:#fdba74}'],
veterans:['Veterans Day',one(function(y){return day(y,11,11)}),'Thank you to every veteran. Happy Veterans Day.','#0a3161','#b22234','10,30,72','',US],
thanksgiving:['Thanksgiving',function(y){var t=nth(y,11,4,4);return[add(t,-1),add(t,3)]},'Happy Thanksgiving from our family to yours.','#431407','#b45309','58,22,6','',B+'#7c2d12;color:#fde68a}'],
christmas:['Christmas',function(y){return[day(y,12,20),day(y,12,27)]},'Merry Christmas from all of us at GrayCo!','#14532d','#c8102e','10,52,30','',B+'repeating-linear-gradient(135deg,#c8102e 0 18px,#a00d24 18px 36px)}']};
function ok(v){return /^20\d\d-[01]\d-[0-3]\d$/.test(String(v||''))}
/* which day is it? The CRM may turn a day off or give it other dates (those count for that year only) */
function pick(o,now){o=o||{};var t=ymd(now),y=now.getFullYear(),k,s,e,j,x;
for(k in CAL){if(o[k+'Off']===true)continue;s=o[k+'Start'];e=o[k+'End'];
if(ok(s)&&ok(e)&&e>=ymd(add(now,-60))){if(s<=t&&t<=e)return k;continue}
for(j=0;j<2;j++){x=CAL[k][1](y+j);if(ymd(x[0])<=t&&t<=ymd(x[1]))return k}}return ''}
function js(f){if(got[f])return;got[f]=1;var s=d.createElement('script');s.src=f;s.async=false;d.head.appendChild(s)}
function bar(){if(ban&&!ban.parentNode&&d.body)d.body.insertBefore(ban,d.body.firstChild)}
/* apply(): today's day with what is remembered; apply(changes): the CRM's switches just read (null = none) */
function apply(o){if(o!==undefined){over=o||{};try{localStorage.setItem('gc_hol',JSON.stringify({t:Date.now(),o:over}))}catch(e){}}
var k=CAL[q]?q:pick(over,new Date()),c=CAL[k],words=k?String(over[k+'Banner']||c[2]).slice(0,160):'',T,x,shut=0;
if(k===cur&&words===txt)return k;
if(st)st.remove();if(ban)ban.remove();st=ban=null;if(cur&&k!==cur&&G.off)G.off();
cur=k;txt=words;if(!k){h.removeAttribute('data-holiday');return ''}
h.setAttribute('data-holiday',k);T=c[5];st=d.createElement('style');st.id='gc-holiday-css';
st.textContent='html[data-holiday]{--ink:'+c[3]+';--accent:'+c[4]+';--dark:rgb('+T+')}html[data-holiday] .top2::after{background:linear-gradient(90deg,rgba('+T+',.94) 0%,rgba('+T+',.78) 42%,rgba('+T+',.15) 100%),linear-gradient(0deg,rgba('+T+',.85),transparent 45%)}'+
B+'var(--ink);color:#fff;font:700 15px/1.4 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;text-align:center;padding:10px 44px;position:relative;letter-spacing:.01em}#gcHoliday button{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:inherit;font-size:20px;width:36px;height:36px;cursor:pointer}'+(c[7]||'');
d.head.appendChild(st);
try{shut=sessionStorage.getItem('gc_hol_x')===k+'|'+words}catch(e){}
if(!shut){ban=d.createElement('div');ban.id='gcHoliday';ban.setAttribute('role','note');ban.appendChild(d.createTextNode(words));
x=d.createElement('button');x.setAttribute('aria-label','Close');x.textContent='×';
x.onclick=function(){try{sessionStorage.setItem('gc_hol_x',k+'|'+words)}catch(e){}if(ban)ban.remove()};ban.appendChild(x);bar()}
js('/holiday.js');js('/holiday/'+(c[6]||'classic')+'.js');if(G.dress)G.dress();return k}
var G=w.GCHoliday={apply:apply,pick:pick,CAL:CAL,ymd:ymd,active:function(){return cur},words:function(){return txt}};
try{q=new URLSearchParams(location.search).get('holiday')||''}catch(e){}
try{var m=JSON.parse(localStorage.getItem('gc_hol')||'null');if(m&&m.o){over=m.o;age=m.t||0}}catch(e){}
if(apply()){
/* the banner is in the page before the first paint; a page change opens from where the visitor tapped */
if(!d.body)new MutationObserver(function(l,ob){if(d.body){ob.disconnect();bar()}}).observe(h,{childList:true});
try{var c=(sessionStorage.getItem('gc_hxy')||'').split(',');if(c.length===2){h.style.setProperty('--hx',c[0]+'px');h.style.setProperty('--hy',c[1]+'px')}}catch(e){}}
/* the home page reads the CRM's switches itself and passes them on; the other pages ask at most once an hour, after the page is there */
if(!w.__GC_SPA__&&Date.now()-age>36e5)w.addEventListener('load',function(){try{fetch('/.netlify/functions/get-content',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j)apply(j.holidays||null)}).catch(function(){})}catch(e){}});
})(window,document);`;
