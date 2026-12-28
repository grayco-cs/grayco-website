// The HTML for one landing page (build-pages.mjs calls render()). Plain HTML and a little CSS so the page is fast
// (Google Ads Quality Score and Core Web Vitals) and readable by every search engine without JavaScript.
// The form and the tracking come from /gc-track.js.

import { HOL_HEAD } from './holiday-head.mjs';
import { CORE_HEAD, CORE_CSS, CORE_JS, LAND_CSS, LAND_HERO, LAND_JS } from './motion.mjs';
import { SKY_TAG } from './skyline.mjs';
const MOTION_END = `<script>${CORE_JS}
${LAND_JS}</script><i id="gc-end" hidden></i>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonLd = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const cld = (u, w) => /res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(u) ? u.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_fill,w_${w},h_${Math.round(w * 0.66)}/`) : u;

const CSS = `
:root{color-scheme:light;--paper:#F6F5F1;--paper-2:#EEEDE6;--ink:#171055;--body:#33333D;--mute:#62626C;--line:rgba(23,16,85,.16);--accent:#EE5F1C;--card:#fff;
--disp:"Archivo",system-ui,sans-serif;--sans:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--paper);color:var(--body);font:16px/1.6 var(--sans);padding-bottom:72px}
a{color:var(--ink)}img{max-width:100%;display:block}
.w{max-width:1120px;margin:0 auto;padding:0 16px}
.top{background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20}
.top .w{display:flex;align-items:center;gap:16px;height:64px}.top img{height:40px;width:auto}
.top nav{margin-left:auto;display:flex;gap:18px;align-items:center;font-weight:600;font-size:15px}.top nav a{text-decoration:none}
.top .ph{background:var(--ink);color:#fff;padding:9px 14px;border-radius:4px;white-space:nowrap}
@media (max-width:760px){.top nav .hide{display:none}}
.hero{background:var(--ink);color:#fff;padding:40px 0 48px}
.hero .w{display:grid;grid-template-columns:1.15fr .85fr;gap:40px;align-items:start}
@media (max-width:900px){.hero .w{grid-template-columns:1fr}}
.kick{font:600 13px/1.3 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:#F7B28C}
h1{font:800 clamp(32px,5vw,54px)/1.04 var(--disp);font-stretch:85%;margin:10px 0 16px;color:#fff;letter-spacing:-.01em}
.hero p.lead{font-size:18px;color:#E4E2F2;max-width:60ch;margin:0 0 22px}
.btns{display:flex;flex-wrap:wrap;gap:10px}
.btn{display:inline-flex;align-items:center;gap:8px;font:700 16px var(--sans);padding:14px 20px;border-radius:4px;text-decoration:none;border:2px solid transparent;cursor:pointer}
.btn.o{background:var(--accent);color:#fff}.btn.g{border-color:rgba(255,255,255,.55);color:#fff;background:transparent}
.trust{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px;padding:0;list-style:none}
.trust li{font-size:13px;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:5px 12px;color:#F6F5F1}
.form{background:#fff;color:var(--body);border-radius:6px;padding:20px;box-shadow:0 24px 44px -30px rgba(0,0,0,.6)}
.form h2{font:800 22px/1.2 var(--disp);color:var(--ink);margin:0 0 4px}.form p.sm{margin:0 0 12px;font-size:14px;color:var(--mute)}
.form label{display:block;font-size:13px;font-weight:600;color:var(--ink);margin:10px 0 4px}
.form input,.form textarea{width:100%;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #c9c7d6;border-radius:4px;background:#fbfbfd;color:var(--body)}
.form textarea{min-height:84px;resize:vertical}.form .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.form button{width:100%;margin-top:14px;justify-content:center}.form .msg{font-size:14px;margin:10px 0 0}.form .hp{position:absolute;left:-9999px}
section{padding:52px 0}section.alt{background:#fff}
h2.s{font:800 clamp(26px,3.4vw,38px)/1.1 var(--disp);font-stretch:85%;color:var(--ink);margin:0 0 22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.it{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:16px}.alt .it{background:var(--paper)}
.it h3{font:700 17px/1.3 var(--sans);color:var(--ink);margin:0 0 6px}.it p{margin:0;font-size:15px}
.pj{background:var(--card);border:1px solid var(--line);border-radius:6px;overflow:hidden}
.pj img{aspect-ratio:3/2;object-fit:cover;width:100%;background:var(--paper-2)}.pj div{padding:14px 16px}
.pj .tag{font:600 12px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.pj h3{font:700 17px/1.3 var(--sans);color:var(--ink);margin:4px 0 6px}.pj p{margin:0;font-size:14.5px}
.steps{counter-reset:st;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.steps div{counter-increment:st;border-top:3px solid var(--accent);padding-top:12px}
.steps div::before{content:counter(st,decimal-leading-zero);font:700 13px var(--sans);color:var(--accent)}
.steps h3{font:700 18px var(--sans);color:var(--ink);margin:4px 0}.steps p{margin:0;font-size:15px}
.rv{background:var(--card);border-left:4px solid var(--accent);padding:14px 16px;border-radius:0 6px 6px 0}.rv p{margin:0 0 6px;font-style:italic}.rv span{font-size:13px;color:var(--mute)}
details{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:14px 16px;margin:0 0 10px}
details summary{font-weight:700;color:var(--ink);cursor:pointer}details p{margin:10px 0 0}
.links{display:flex;flex-wrap:wrap;gap:8px}.links a{background:var(--card);border:1px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none;font-weight:600;font-size:14px}
.cta{background:var(--accent);color:#fff;text-align:center}.cta h2{color:#fff}.cta .btn.o{background:var(--ink)}
footer{background:var(--ink);color:#D9D7EC;padding:36px 0;font-size:14px}footer a{color:#fff}footer .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px}
footer h4{color:#fff;margin:0 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:.06em}footer ul{list-style:none;padding:0;margin:0}footer li{margin:4px 0}
.bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--line)}
.bar a{display:flex;align-items:center;justify-content:center;gap:6px;padding:15px 8px;font-weight:700;text-decoration:none;color:#fff;background:var(--accent)}.bar a+a{background:var(--ink)}
@media (min-width:901px){.bar{display:none}body{padding-bottom:0}}
.crumbs{font-size:13px;color:#B9B6D8;margin:0 0 6px}.crumbs a{color:#B9B6D8}
` + CORE_CSS + LAND_CSS;

/* one item of the job-photo list: a photo, or a before / after pair side by side */
function workCard(w) {
  const img = (ph, lab) => `<div class="pw" style="position:relative;flex:1;min-width:0"><img src="${esc(ph[0])}" alt="${esc(ph[1])}" width="1050" height="788" loading="lazy" style="height:auto;aspect-ratio:${w.kind === 'pair' ? '3/4' : '4/3'};object-fit:cover;width:100%;display:block">${lab ? `<span style="position:absolute;left:8px;top:8px;background:rgba(15,20,40,.82);color:#fff;font:700 12px var(--sans);letter-spacing:.06em;padding:4px 8px;border-radius:3px">${lab}</span>` : ''}</div>`;
  const pics = w.kind === 'pair' ? `<div style="display:flex;gap:3px">${img(w.photos[0], 'BEFORE')}${img(w.photos[1], 'AFTER')}</div>` : img(w.photos[0], '');
  return `<figure class="pj" style="margin:0">${pics}<figcaption><div>${w.title ? `<h3>${esc(w.title)}</h3>` : ''}${w.note ? `<p>${esc(w.note)}</p>` : ''}</div></figcaption></figure>`;
}
export function render(p, ctx) {
  const { site, phone, phoneHref, address, all, projectsFor, ePhone, eHref } = ctx;
  const url = site + '/' + p.slug;
  const projs = projectsFor(p.projects);
  const myWork = (ctx.work || []).filter(w => w.cat === p.slug);
  const ogPh = myWork[0] ? myWork[0].photos[myWork[0].photos.length - 1][0] : '';
  const isTown = p.kind === 'town';
  const services = isTown ? p.services.map(sl => all.find(x => x.slug === sl)).filter(Boolean) : [];
  const related = (isTown ? p.near : p.related).map(sl => all.find(x => x.slug === sl)).filter(Boolean);
  const needLabel = isTown ? 'A project in ' + p.town : p.need;
  const faqs = p.faqs || [];

  const ld = [
    { '@context': 'https://schema.org', '@type': 'Service', name: isTown ? 'General contractor in ' + p.town + ', ' + p.state : p.serviceType, serviceType: isTown ? 'General contractor' : p.serviceType,
      url, description: p.desc, provider: { '@id': site + '/#business' },
      ...(p.emergency ? { hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' } } : {}),
      areaServed: isTown ? { '@type': 'City', name: p.town + ', ' + p.state } : ['Memphis, TN', 'Bartlett, TN', 'Collierville, TN', 'Cordova, TN', 'Germantown, TN'].map(n => ({ '@type': 'City', name: n })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' }, { '@type': 'ListItem', position: 2, name: isTown ? p.town : p.serviceType, item: url }] }
  ];
  if (faqs.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) });

  const bullets = isTown
    ? services.map(sv => `<a class="it" href="/${sv.slug}" style="text-decoration:none"><h3>${esc(sv.serviceType)} in ${esc(p.town)} →</h3><p>${esc(sv.desc)}</p></a>`).join('')
    : p.bullets.map(b => `<div class="it"><h3>${esc(b[0])}</h3><p>${esc(b[1])}</p></div>`).join('');

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#171055">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="GrayCo Construction Services">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(ogPh ? (/^https:/.test(ogPh) ? ogPh : site + ogPh) : projs[0] ? cld(projs[0].photo, 1200) : site + '/icon-512.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://res.cloudinary.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,700..800&family=IBM+Plex+Sans:wght@400;600;700&display=swap">
<style>${CSS}</style>
${ld.map(jsonLd).join('\n')}
<script>${CORE_HEAD}</script>
<script src="/gc-track.js" defer></script>
<script>${HOL_HEAD}</script>
</head><body data-landing="${esc(p.slug)}" data-town="${esc(isTown ? p.town : '')}" data-service="${esc(isTown ? '' : p.serviceType)}">
<header class="top"><div class="w"><a href="/" aria-label="GrayCo Construction Services home"><img src="/logo.png" alt="GrayCo Construction Services" width="69" height="40"></a>
<nav><a class="hide" href="/services">Services</a><a class="hide" href="/projects">Projects</a><a class="hide" href="#estimate">Get an estimate</a><a class="ph" href="tel:${phoneHref}">${esc(phone)}</a></nav></div></header>
<main>
<div class="hero"><script>${LAND_HERO}</script><div class="w"><div>
<p class="crumbs"><a href="/">Home</a> › ${esc(isTown ? p.town + ', ' + p.state : p.serviceType)}</p>
<div class="kick">${esc(isTown ? 'Licensed general contractor · ' + p.town + ', ' + p.state : p.kicker)}</div>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.intro)}</p>
<div class="btns">${p.emergency ? `<a class="btn o" href="tel:${eHref}">Call 24/7: ${esc(ePhone)}</a>` : `<a class="btn o" href="tel:${phoneHref}">Call ${esc(phone)}</a>`}<a class="btn g" href="#estimate">Get an estimate</a></div>
<ul class="trust">${p.emergency || isTown ? `<li><b>24/7 water emergencies: <a href="tel:${eHref}" style="color:#fff">${esc(ePhone)}</a></b></li>` : ''}<li>TN General Contractor #85034</li><li>Licensed in TN, AR &amp; MS</li><li>BBB A+ rating</li><li>IICRC WRT-certified owner</li><li>1-year workmanship warranty in writing</li></ul>
</div>
<form class="form" id="estimate" data-gc-form data-type="${esc(isTown ? 'estimate' : p.type)}" data-need="${esc(needLabel)}" novalidate>
<h2>Get an estimate</h2><p class="sm">${p.emergency ? `<b>Water coming in right now? Call <a href="tel:${eHref}">${esc(ePhone)}</a> — we answer 24/7.</b> ` : ''}We reply within one business day, and estimates are free. In a hurry? Call <a href="tel:${phoneHref}">${esc(phone)}</a>.</p>
<label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required maxlength="100">
<div class="two"><div><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" maxlength="30"></div><div><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" maxlength="254"></div></div>
<label for="f-addr">Address or ZIP</label><input id="f-addr" name="address" autocomplete="street-address" maxlength="200"${isTown ? ` placeholder="${esc(p.town)}, ${esc(p.state)}"` : ''}>
<label for="f-msg">What happened / what do you need?</label><textarea id="f-msg" name="message" maxlength="4000"></textarea>
<label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off" maxlength="200"></label>
<button class="btn o" type="submit">Send</button><p class="msg" role="status" aria-live="polite"></p>
</form></div>${SKY_TAG}</div>

<section><div class="w"><h2 class="s">${isTown ? 'What we do in ' + esc(p.town) : 'What we handle'}</h2><div class="grid">${bullets}</div></div></section>
${myWork.length ? `<section class="alt" id="our-work"><div class="w"><h2 class="s">From our ${esc(p.serviceType.toLowerCase())} jobs</h2><div class="grid">${myWork.slice(0, 4).map(workCard).join('')}</div><p class="sm" style="margin-top:14px">Real GrayCo job photos — addresses and names left out. <a href="/our-work#${esc(p.slug)}">See all ${esc(p.serviceType.toLowerCase())} photos →</a></p></div></section>` : ''}

<section class="alt"><div class="w"><h2 class="s">Recent projects, start to finish</h2><p>Full jobs from beginning to end — what it looked like, the work in the middle and the finished result — are on our projects page.</p><p style="margin-top:14px"><a class="btn o" href="/projects">See recent projects →</a></p></div></section>

${p.steps ? `<section><div class="w"><h2 class="s">How it works</h2><div class="steps">${p.steps.map(st => `<div><h3>${esc(st[0])}</h3><p>${esc(st[1])}</p></div>`).join('')}</div></div></section>` : ''}

<section class="alt" id="reviews" hidden><div class="w"><h2 class="s">What customers say</h2><div class="grid" id="reviews-list"></div></div></section>

${faqs.length ? `<section><div class="w"><h2 class="s">Questions we hear</h2>${faqs.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div></section>` : ''}

<section class="${faqs.length ? 'alt' : ''}"><div class="w"><h2 class="s">${isTown ? 'Nearby' : 'Related'}</h2><div class="links">${related.map(r => `<a href="/${r.slug}">${esc(r.kind === 'town' ? r.town + ', ' + r.state : r.serviceType)}</a>`).join('')}<a href="/faq">Facts &amp; FAQ</a><a href="/our-work">Our work</a><a href="/company">About GrayCo</a><a href="/contact">Contact</a></div></div></section>

<section class="cta"><div class="w"><h2 class="s">${isTown ? 'Working on something in ' + esc(p.town) + '?' : 'Talk to a GrayCo project manager today'}</h2><div class="btns" style="justify-content:center"><a class="btn o" href="tel:${phoneHref}">Call ${esc(phone)}</a><a class="btn g" href="#estimate">Get an estimate</a></div></div></section>
</main>
<footer><div class="w cols">
<div><h4>GrayCo Construction Services</h4><p style="margin:0">${esc(address)}<br><a href="tel:${phoneHref}">${esc(phone)}</a> · <a href="mailto:office@grayco-cs.com">office@grayco-cs.com</a><br>Office: Mon – Fri, 7:00 AM – 5:00 PM<br><b>Water emergencies 24/7: <a href="tel:${eHref}">${esc(ePhone)}</a></b><br>Licensed General Contractor in Tennessee (#85034), Arkansas &amp; Mississippi</p></div>
<div><h4>Services</h4><ul>${all.filter(x => x.kind !== 'town').map(x => `<li><a href="/${x.slug}">${esc(x.serviceType)}</a></li>`).join('')}</ul></div>
<div><h4>Areas we serve</h4><ul>${all.filter(x => x.kind === 'town').map(x => `<li><a href="/${x.slug}">${esc(x.town)}, ${esc(x.state)}</a></li>`).join('')}</ul></div>
</div>${SKY_TAG}</footer>
<div class="bar"><a href="tel:${p.emergency ? eHref : phoneHref}">📞 ${p.emergency ? 'Call 24/7' : 'Call now'}</a><a href="#estimate">Get an estimate</a></div>
${MOTION_END}
</body></html>
`;
}

/* ── /faq: one page of plain facts and direct answers, the page AI search tools (ChatGPT, Perplexity, Google AI,
   Claude, Copilot) can quote. Every answer comes from landing/pages.mjs or the business facts below, which are the same
   facts the rest of the site already states — add nothing here that is not true and on the site. ── */
export function renderFaq(ctx) {
  const { site, phone, phoneHref, address, all, ePhone, eHref } = ctx;
  const url = site + '/faq';
  const services = all.filter(x => x.kind !== 'town'), towns = all.filter(x => x.kind === 'town');
  const townList = towns.map(t => t.town + ', ' + t.state).join('; ');
  const facts = [
    ['Business', 'GrayCo Construction Services LLC — a licensed general contractor (also GrayCo Mitigation for water and fire damage)'],
    ['Office', address + ' · ' + phone + ' · office@grayco-cs.com · Mon – Fri, 7:00 AM – 5:00 PM'],
    ['24/7 water emergencies', ePhone + ' — answered every day of the year, nights, weekends and holidays'],
    ['Licenses', 'General contractor licensed in Tennessee (#85034), Arkansas and Mississippi'],
    ['Credentials', 'BBB A+ rating · IICRC WRT-certified water restoration training on the ownership team · 1-year workmanship warranty in writing'],
    ['Services', services.map(s => s.serviceType).join(' · ')],
    ['Areas served', townList + ' — the Memphis metro and the Mid-South']
  ];
  const general = [
    ['What does GrayCo Construction Services do?', 'GrayCo is a Bartlett, Tennessee general contractor. We do ' + services.map(s => s.serviceType.toLowerCase()).join(', ') + ' — from the first call to the final walk-through, with one company doing the mitigation and the rebuild.'],
    ['Where is GrayCo located?', 'Our office is at ' + address + '. We work across the Memphis metro and the Mid-South: ' + townList + '.'],
    ['Is GrayCo licensed?', 'Yes. GrayCo is a licensed general contractor in Tennessee (#85034), Arkansas and Mississippi, and is rated A+ by the Better Business Bureau.'],
    ['Does GrayCo answer water emergencies 24/7?', 'Yes. Call ' + ePhone + ' any hour, any day. The office line, ' + phone + ', is answered Monday to Friday, 7:00 AM to 5:00 PM.'],
    ['Does GrayCo work with insurance companies?', 'Yes. We work directly with adjusters and carriers: we document the loss with photos and moisture readings and write a line-item scope for the claim. You choose your contractor — your insurance company does not.'],
    ['Is GrayCo\'s work guaranteed?', 'Yes — a one-year workmanship warranty, in writing.'],
    ['How do I get an estimate?', 'Estimates are free. Call ' + phone + ' or send the form on any page of grayco-cs.com; we reply within one business day.']
  ];
  const seen = new Set(general.map(f => f[0]));
  const groups = all.map(p => ({ p, faqs: (p.faqs || []).filter(f => !seen.has(f[0] + '|' + f[1]) && seen.add(f[0] + '|' + f[1])) })).filter(g => g.faqs.length);
  const allFaqs = general.concat(...groups.map(g => g.faqs));
  const label = p => p.kind === 'town' ? p.town + ', ' + p.state : p.serviceType;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', url, mainEntity: allFaqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' }, { '@type': 'ListItem', position: 2, name: 'Facts & FAQ', item: url }] }
  ];
  const title = 'GrayCo Construction Services — Facts & FAQ | Memphis General Contractor';
  const desc = 'Straight answers about GrayCo Construction Services: licenses (TN GC #85034, AR, MS), 24/7 water emergencies, insurance claims, warranty, services and the areas we serve around Memphis.';
  const qa = f => `<details open><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`;
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#171055">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="GrayCo Construction Services">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site}/icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,700..800&family=IBM+Plex+Sans:wght@400;600;700&display=swap">
<style>${CSS}
.facts{display:grid;grid-template-columns:minmax(140px,220px) 1fr;gap:0;margin:0;background:var(--card);border:1px solid var(--line);border-radius:6px;overflow:hidden}
.facts dt,.facts dd{margin:0;padding:12px 16px;border-top:1px solid var(--line)}.facts dt{font-weight:700;color:var(--ink);background:var(--paper)}
.facts dt:first-of-type,.facts dd:first-of-type{border-top:0}
@media (max-width:640px){.facts{grid-template-columns:1fr}.facts dd{border-top:0;padding-top:0}}
h3.g{font:700 20px/1.3 var(--sans);color:var(--ink);margin:28px 0 10px}h3.g a{text-decoration:none}</style>
${ld.map(jsonLd).join('\n')}
<script>${CORE_HEAD}</script>
<script src="/gc-track.js" defer></script>
<script>${HOL_HEAD}</script>
</head><body data-landing="faq">
<header class="top"><div class="w"><a href="/" aria-label="GrayCo Construction Services home"><img src="/logo.png" alt="GrayCo Construction Services" width="69" height="40"></a>
<nav><a class="hide" href="/services">Services</a><a class="hide" href="/projects">Projects</a><a class="hide" href="/contact">Contact</a><a class="ph" href="tel:${phoneHref}">${esc(phone)}</a></nav></div></header>
<main>
<div class="hero"><div class="w" style="display:block">
<p class="crumbs"><a href="/">Home</a> › Facts &amp; FAQ</p>
<div class="kick">Licensed general contractor · Bartlett, TN</div>
<h1>GrayCo Construction Services: facts and straight answers</h1>
<p class="lead">Who we are, where we work, what we are licensed for and how a job with us goes — in plain words.</p>
<div class="btns"><a class="btn o" href="tel:${eHref}">Water emergency 24/7: ${esc(ePhone)}</a><a class="btn g" href="tel:${phoneHref}">Office ${esc(phone)}</a></div>
</div>${SKY_TAG}</div>
<section><div class="w"><h2 class="s">At a glance</h2><dl class="facts">${facts.map(f => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div></section>
<section class="alt"><div class="w"><h2 class="s">Common questions</h2>${general.map(qa).join('')}
${groups.map(g => `<h3 class="g"><a href="/${g.p.slug}">${esc(label(g.p))} →</a></h3>${g.faqs.map(qa).join('')}`).join('\n')}</div></section>
<section><div class="w"><h2 class="s">Services and areas</h2><div class="links">${all.map(r => `<a href="/${r.slug}">${esc(label(r))}</a>`).join('')}<a href="/our-work">Our work</a><a href="/company">About GrayCo</a><a href="/contact">Contact</a></div></div></section>
</main>
<footer><div class="w cols">
<div><h4>GrayCo Construction Services</h4><p style="margin:0">${esc(address)}<br><a href="tel:${phoneHref}">${esc(phone)}</a> · <a href="mailto:office@grayco-cs.com">office@grayco-cs.com</a><br>Office: Mon – Fri, 7:00 AM – 5:00 PM<br><b>Water emergencies 24/7: <a href="tel:${eHref}">${esc(ePhone)}</a></b><br>Licensed General Contractor in Tennessee (#85034), Arkansas &amp; Mississippi</p></div>
<div><h4>Services</h4><ul>${services.map(x => `<li><a href="/${x.slug}">${esc(x.serviceType)}</a></li>`).join('')}</ul></div>
<div><h4>Areas we serve</h4><ul>${towns.map(x => `<li><a href="/${x.slug}">${esc(x.town)}, ${esc(x.state)}</a></li>`).join('')}</ul></div>
</div>${SKY_TAG}</footer>
<div class="bar"><a href="tel:${eHref}">📞 Call 24/7</a><a href="tel:${phoneHref}">Office</a></div>
${MOTION_END}
</body></html>
`;
}

export function renderWork(ctx) {
  const { site, phone, phoneHref, address, all, ePhone, eHref } = ctx;
  const url = site + '/our-work';
  const work = ctx.work || [], withPh = all.filter(x => x.kind !== 'town' && work.some(w => w.cat === x.slug)).map(x => Object.assign({}, x, { items: work.filter(w => w.cat === x.slug) }));
  const services = all.filter(x => x.kind !== 'town'), towns = all.filter(x => x.kind === 'town');
  const townList = towns.map(t => t.town + ', ' + t.state).join('; ');
  const facts = [
    ['Business', 'GrayCo Construction Services LLC — a licensed general contractor (also GrayCo Mitigation for water and fire damage)'],
    ['Office', address + ' · ' + phone + ' · office@grayco-cs.com · Mon – Fri, 7:00 AM – 5:00 PM'],
    ['24/7 water emergencies', ePhone + ' — answered every day of the year, nights, weekends and holidays'],
    ['Licenses', 'General contractor licensed in Tennessee (#85034), Arkansas and Mississippi'],
    ['Credentials', 'BBB A+ rating · IICRC WRT-certified water restoration training on the ownership team · 1-year workmanship warranty in writing'],
    ['Services', services.map(s => s.serviceType).join(' · ')],
    ['Areas served', townList + ' — the Memphis metro and the Mid-South']
  ];
  const general = [
    ['What does GrayCo Construction Services do?', 'GrayCo is a Bartlett, Tennessee general contractor. We do ' + services.map(s => s.serviceType.toLowerCase()).join(', ') + ' — from the first call to the final walk-through, with one company doing the mitigation and the rebuild.'],
    ['Where is GrayCo located?', 'Our office is at ' + address + '. We work across the Memphis metro and the Mid-South: ' + townList + '.'],
    ['Is GrayCo licensed?', 'Yes. GrayCo is a licensed general contractor in Tennessee (#85034), Arkansas and Mississippi, and is rated A+ by the Better Business Bureau.'],
    ['Does GrayCo answer water emergencies 24/7?', 'Yes. Call ' + ePhone + ' any hour, any day. The office line, ' + phone + ', is answered Monday to Friday, 7:00 AM to 5:00 PM.'],
    ['Does GrayCo work with insurance companies?', 'Yes. We work directly with adjusters and carriers: we document the loss with photos and moisture readings and write a line-item scope for the claim. You choose your contractor — your insurance company does not.'],
    ['Is GrayCo\'s work guaranteed?', 'Yes — a one-year workmanship warranty, in writing.'],
    ['How do I get an estimate?', 'Estimates are free. Call ' + phone + ' or send the form on any page of grayco-cs.com; we reply within one business day.']
  ];
  const seen = new Set(general.map(f => f[0]));
  const groups = all.map(p => ({ p, faqs: (p.faqs || []).filter(f => !seen.has(f[0] + '|' + f[1]) && seen.add(f[0] + '|' + f[1])) })).filter(g => g.faqs.length);
  const allFaqs = general.concat(...groups.map(g => g.faqs));
  const label = p => p.kind === 'town' ? p.town + ', ' + p.state : p.serviceType;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', url, name: 'GrayCo job photos', about: withPh.map(x => x.serviceType) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' }, { '@type': 'ListItem', position: 2, name: 'Our work', item: url }] }
  ];
  const title = 'Our work — fire, water, storm, mold and remodeling jobs | GrayCo Construction Services';
  const desc = 'Photos from real GrayCo jobs around Memphis — fire and water damage, trees on houses, mold, remodeling and commercial — and what we do on each kind of job.';
  const first = work[0] && work[0].photos[work[0].photos.length - 1];
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#171055">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="GrayCo Construction Services">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${first ? (/^https:/.test(first[0]) ? first[0] : site + first[0]) : site + '/icon-512.png'}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,700..800&family=IBM+Plex+Sans:wght@400;600;700&display=swap">
<style>${CSS}
.facts{display:grid;grid-template-columns:minmax(140px,220px) 1fr;gap:0;margin:0;background:var(--card);border:1px solid var(--line);border-radius:6px;overflow:hidden}
.facts dt,.facts dd{margin:0;padding:12px 16px;border-top:1px solid var(--line)}.facts dt{font-weight:700;color:var(--ink);background:var(--paper)}
.facts dt:first-of-type,.facts dd:first-of-type{border-top:0}
@media (max-width:640px){.facts{grid-template-columns:1fr}.facts dd{border-top:0;padding-top:0}}
h3.g{font:700 20px/1.3 var(--sans);color:var(--ink);margin:28px 0 10px}h3.g a{text-decoration:none}</style>
${ld.map(jsonLd).join('\n')}
<script>${CORE_HEAD}</script>
<script src="/gc-track.js" defer></script>
<script>${HOL_HEAD}</script>
</head><body data-landing="our-work">
<header class="top"><div class="w"><a href="/" aria-label="GrayCo Construction Services home"><img src="/logo.png" alt="GrayCo Construction Services" width="69" height="40"></a>
<nav><a class="hide" href="/services">Services</a><a class="hide" href="/projects">Projects</a><a class="hide" href="/contact">Contact</a><a class="ph" href="tel:${phoneHref}">${esc(phone)}</a></nav></div></header>
<main>
<div class="hero"><div class="w" style="display:block">
<p class="crumbs"><a href="/">Home</a> › Our work</p>
<div class="kick">Real jobs · Memphis area</div>
<h1>Our work: what the damage looked like and what we do about it</h1>
<p class="lead">Photos and before / afters from GrayCo job sites, sorted by the kind of work, newest first. Addresses and names are left out.</p>
<p class="links" style="margin-top:14px">${withPh.map(x => `<a href="#${esc(x.slug)}">${esc(x.serviceType)}</a>`).join('')}</p>
<div class="btns"><a class="btn o" href="tel:${eHref}">Water emergency 24/7: ${esc(ePhone)}</a><a class="btn g" href="tel:${phoneHref}">Office ${esc(phone)}</a></div>
</div>${SKY_TAG}</div>
${withPh.map((x, i) => `<section${i % 2 ? ' class="alt"' : ''} id="${esc(x.slug)}"><div class="w"><h2 class="s">${esc(x.serviceType)}</h2><div class="grid">${x.items.map(workCard).join('')}</div><p style="margin-top:14px"><a href="/${x.slug}">${esc(x.serviceType)}: how it works →</a></p></div></section>`).join('\n')}
</main>
<footer><div class="w cols">
<div><h4>GrayCo Construction Services</h4><p style="margin:0">${esc(address)}<br><a href="tel:${phoneHref}">${esc(phone)}</a> · <a href="mailto:office@grayco-cs.com">office@grayco-cs.com</a><br>Office: Mon – Fri, 7:00 AM – 5:00 PM<br><b>Water emergencies 24/7: <a href="tel:${eHref}">${esc(ePhone)}</a></b><br>Licensed General Contractor in Tennessee (#85034), Arkansas &amp; Mississippi</p></div>
<div><h4>Services</h4><ul>${services.map(x => `<li><a href="/${x.slug}">${esc(x.serviceType)}</a></li>`).join('')}</ul></div>
<div><h4>Areas we serve</h4><ul>${towns.map(x => `<li><a href="/${x.slug}">${esc(x.town)}, ${esc(x.state)}</a></li>`).join('')}</ul></div>
</div>${SKY_TAG}</footer>
<div class="bar"><a href="tel:${eHref}">📞 Call 24/7</a><a href="tel:${phoneHref}">Office</a></div>
${MOTION_END}
</body></html>
`;
}

/* ── /llms.txt: a short plain-text guide to the site for AI tools (llmstxt.org) ── */
export function renderLlms(ctx) {
  const { site, phone, address, all, ePhone } = ctx;
  const services = all.filter(x => x.kind !== 'town'), towns = all.filter(x => x.kind === 'town');
  return `# GrayCo Construction Services

> Licensed general contractor in Bartlett, Tennessee (Memphis metro), licensed in Tennessee (#85034), Arkansas and Mississippi. Water and fire damage restoration with 24/7 water emergency response, insurance restoration, home remodeling and commercial construction across the Mid-South.

- Office: ${address} · ${phone} · office@grayco-cs.com · Mon–Fri 7:00 AM–5:00 PM
- 24/7 water emergencies: ${ePhone}
- BBB A+ rating; IICRC WRT-certified water restoration training on the ownership team; 1-year workmanship warranty in writing
- Free estimates; replies within one business day

## Key pages

- [Facts & FAQ](${site}/faq): licenses, hours, service area and direct answers to common questions
- [Services](${site}/services)
- [Projects](${site}/projects): completed work with photos
- [Our work](${site}/our-work): photos from real GrayCo jobs (fire, water, storm, mold, remodeling, commercial) and what we do on each kind of job
- [About GrayCo](${site}/company)
- [Contact](${site}/contact)

## Services

${services.map(s => `- [${s.serviceType}](${site}/${s.slug}): ${s.desc}`).join('\n')}

## Areas served

${towns.map(t => `- [${t.town}, ${t.state}](${site}/${t.slug}): ${t.desc}`).join('\n')}
`;
}
