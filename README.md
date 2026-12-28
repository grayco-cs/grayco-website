# GrayCo Construction Services — website

A single-file site. Everything (markup, CSS, JS, content, logo) lives in `index.html`.
No build step, no framework, no node_modules needed to view it — open the file in a browser.

## Files

- `index.html` — the entire site
- `netlify/functions/` — small backend that saves admin edits and uploaded photos
  - `_auth.mjs` — password check shared by the other functions
  - `get-content.mjs` / `save-content.mjs` — read + write site content
  - `upload-media.mjs` / `media.mjs` — store + serve uploaded photos
- `netlify.toml`, `package.json` — Netlify config (functions need `@netlify/blobs`; page addresses)
- `build-pages.mjs` — runs on deploy; writes `pages/<page>.html` so each page has its own title,
  description and canonical before JavaScript runs (search engines need this)
- `sitemap.xml`, `robots.txt`, `404.html`, `logo.png`, icons — search engines and browsers
- `SEO-SETUP.md` — **how to get the site into Google Search Console and Bing Webmaster Tools**

## How index.html is organized

Read it in this order — it's long but regular:

1. `<style>` — all CSS. Design tokens are at the top in `:root` (`--paper`, `--ink`
   navy, `--accent` orange, type stacks). Sections below are commented by name
   (NAV, HERO, THREE PANELS, NEWS, COMPANY, SERVICES, PROJECTS, REVIEWS, CAREERS,
   FOOTER, PAGES, MOTION, ADMIN).
2. `<head>` — title, description, canonical, link-preview tags and the business structured data
   (address, phone, hours, service area). Keep these in step with the Contact section.
3. Markup — one `<div class="page" data-page="...">` per page: home, company,
   services, projects, news, careers, contact. Most are empty shells; content is
   rendered by JS.
4. `<script>`:
   - `DEFAULT_CONTENT` — all site copy, projects, team, photos as one JSON object
   - `render()` — draws every section from `CONTENT`
   - router — real addresses (`/services`); `go()` / `showPage()` / `currentPage()`; old `#/services` links still work
   - storage — loads saved content from the Netlify function, falls back to defaults
   - `SCHEMA` + editor — drives the admin panel; add a field here and it appears
   - analytics — reads `CONTENT.footer.ga`

**To change text or photos, don't edit the markup — edit `DEFAULT_CONTENT`**, or use
the in-page editor. The markup is just scaffolding.

## Editing from the website itself

Gear button, bottom-right → sign in → edit any section → "Save & publish".

Who can sign in (Netlify → Site configuration → Environment variables, then redeploy):
- `ADMIN_PASSWORD` — **required**. Until it is set, nobody can save (there is no built-in password any more).
- Anyone with an `@grayco-cs.com` address, plus the addresses in `ADMIN_EMAILS`
  (comma list — e.g. the marketing agency: `malcolm@adventuresmedia.com`). Remove an address and it is out at once; when a person
  leaves, set a new `ADMIN_PASSWORD` too, because everyone shares it.

## Landing pages (search + Google Ads)

One page per service and per town — `/water-damage-restoration`, `/fire-damage-restoration`,
`/insurance-restoration`, `/commercial-construction`, `/home-remodeling`, `/memphis`, `/bartlett`,
`/collierville`, `/cordova`, `/germantown`. Plain fast HTML (no editor needed to read them), each with a call
button, the estimate form (straight to the CRM), real GrayCo projects, FAQs and search-engine data.

- Words: `landing/pages.mjs` (edit, push, done). Projects are named by their title in the Projects section, so
  photos and descriptions stay in step. Layout: `landing/template.mjs`.
- `build-pages.mjs` builds them on every deploy, with `_redirects` (their addresses) and `sitemap.xml`.
- The main site links to them from Services ("Learn more") and the footer (Services, Areas we serve).
- Customer reviews appear on them when the CRM has testimonials the customer allowed.
- The ad plan that uses them: `ADS-PLAN.md`.

## Tracking (Google Analytics, Google Ads, Meta, CallRail)

`gc-track.js`, on every page. Gear → Footer, Google & social links: Google Analytics ID, Google Ads tag ID,
the two conversion labels (form sent, phone tap), Meta pixel ID, CallRail swap script. Any left empty falls back
to the CRM's Marketing → 🌐 Website, pixels & guides. Nothing loads until an ID is set.

## Protection against bots and floods (siteguard)

- **Forms** (contact, landing-page estimate, news sign-up) — `GC.guard` in `gc-track.js`: hidden honeypot box, 4-second
  minimum, length/format limits, throw-away e-mail services refused, script-driven/headless browsers silently dropped,
  the same message never sent twice, max 3 sends per 10 minutes per browser. The CRM checks again on its side.
- **The site's own functions** — `netlify/functions/_guard.mjs`: per-IP limits (Netlify Blobs, in-memory fallback), body
  caps, JSON only, CORS to grayco-cs.com only, uploads limited to real photos/videos (no SVG/HTML). Clear abuse (a script
  hitting the sign-in/save/upload doors, 20 wrong passwords in an hour, 1,200+ reads a minute) is **blocked until an Admin
  reviews it**: list in Blobs store `grayco-guard` (`block-ip-*`, `block-fp-*`), incidents in `incidents-YYYY-MM-DD`.
  Review / unblock: `/.netlify/functions/guard-admin` with header `x-guard-key: GUARD_ADMIN_KEY` (set the same secret on
  this site and the CRM). Optional `GUARD_REPORT_URL` (+ `GUARD_REPORT_KEY`): each incident is also posted there (the CRM's
  7 AM digest). No real-time alerts.
- **Editor sign-in** — `_auth.mjs`: the password goes to `check-login` once and is never kept in the browser; a signed cookie
  (12 hours, unreadable for page scripts) opens save and upload. 10 wrong tries per connection and 60 for the whole site in 15
  minutes; above that new browsers wait their turn, browsers that signed in before are not held up. A new `ADMIN_PASSWORD` ends
  every sign-in; use 16 characters or more. Removing `ADMIN_PASSWORD` switches this editor off. `node tests/signin.test.mjs`.
- **Security headers** — `netlify.toml` (`[[headers]]`). Adding a new outside script or service = add its address to the
  Content-Security-Policy there, or the browser will refuse it.

## Google Analytics

Create a GA4 property at analytics.google.com, copy the Measurement ID
(`G-XXXXXXXXXX`), then in the editor: Footer, Google & social links → Google
Analytics Measurement ID. Nothing loads until an ID is set.

It records a page view on every page change. The pages switch without reloading, so GA
wouldn't see the changes on its own. See `initAnalytics()` and `trackPage()`.

## Google & Bing search

See `SEO-SETUP.md`.

## Deploying

This folder lives in the CRM's GitHub repo (`grayco-cs/graycocrm1`, folder `website/`). Best setup — every
change pushed to `main` goes live by itself:

1. Netlify → the grayco-cs.com site → Site configuration → Build & deploy → Link repository → `grayco-cs/graycocrm1`.
2. **Base directory: `website`** · Build command: (leave empty — `netlify.toml` here sets it) · Publish: `website`.
3. Branch: `main`. Save, then Deploys → Trigger deploy.

By hand instead: `cd website && npm install && netlify link && netlify deploy --prod`.
Drag-and-drop deploy won't work — it skips the build (page copies) and `npm install` (the save/upload functions).

## Contact form → CRM

The form sends to the CRM (`crm.grayco-cs.com/.netlify/functions/website-intake`): each message becomes a lead in
the CRM's 📥 Lead Inbox with where the visitor came from (Google Ads click, Google search, Facebook, a tracked
`/go/` link …). If the CRM can't be reached, the same form goes to Netlify Forms instead, so nothing is lost.
See `sendMail()` and `captureAttribution()` in `index.html`.

## Known notes

- Project photos are hosted on Cloudinary (cloud name `dzewujlvg`). They load on
  the deployed site; they do not load in a sandboxed preview.
- The site logo is embedded as base64 PNGs in the CSS — that's why the file is large.
- There is a separate, older React/Vite version of this site in the
  `grayco-cs/grayco-website` GitHub repo. This file is not that project.

## The Memphis line (all year)

One fine line drawing of the city (the Hernando de Soto bridge, the Pyramid, downtown, a house with the logo's roof):
on the rule under the top section of every page, quieter in the footer, small under the "thank you" of the contact form.
It is drawn once when it comes into sight, then a soft light glides along it every 11 seconds (13 in the footer); out of
sight, in a background tab or with "reduce motion" nothing moves. Everything is in `landing/skyline.mjs` (the drawing,
`SKY_CSS`, `SKY_JS`, the markup `SKY_TAG`); `landing/motion.mjs` adds it to the shared motion code, so `index.html`
carries it word for word and the landing pages get it through `landing/template.mjs`. `node tests/skyline.test.mjs`.

The drawing is a mask, so the line takes the color of its place: `--sky` / `--sky-hi` (line / light) where the page is
dark, `--sky-l` / `--sky-l-hi` where it is light; without them paper white (ink on paper) with a light in the day's
accent color. A holiday only recolors it and never draws the city itself; New Year says so with the class `gc-sky1` on
`<html>` (until its file has that line, the shared line stays away on those days, so the city never shows twice).

## Holidays and special days

On a normal day the site is exactly the normal site: the few lines every page has in `<head>`
(`landing/holiday-head.mjs`; `index.html` carries them word for word, `node tests/holiday.test.mjs` checks it)
decide "no holiday" and nothing else is loaded or changed.

On a holiday those lines set the day's colors and the banner before the first paint and load two small files:
`/holiday.js` (the shared part: the places a day may dress, the drawing sheet, the rules) and the day's own file in
`/holiday/` (`newyear.js`; `classic.js` holds the days that do not have their own version yet). When the dates are
over, everything is gone by itself.

Dates, the owner's rule for every day: the site changes 3 days before the holiday and is normal again 2 days after
(so the day after the holiday is the last festive day). Where the eve is part of the holiday the eve counts as the
first day: New Year = December 28 to January 2 (normal on January 3), Christmas = December 21 to December 26 (normal
on December 27). The other days: day minus 3 to day plus 1. The rule is written once (`sp()` / `on()` in the calendar
in `landing/holiday-head.mjs`); the words in the CRM list are in `landing/edits.mjs`.

Every day has the same feel as the Christmas version: the whole site in the day's colors, a patterned banner across the
very top, a mark beside the logo, and drawn pieces falling gently over the whole page once per visit
(`api.fall(...)` in `/holiday.js`). New Year adds a countdown in the banner to midnight January 1 in Memphis
(words typed in the CRM stand beside it) and the fireworks (`holiday/fireworks.js`, asked for by `holiday/newyear.js`
only after the page has loaded, never for "reduce motion"): once per visit a show of about fifteen seconds over the
whole window while the page dims to night, a short welcome of two shells on the next pages, "Light the fireworks" in the
banner to play it again, a shell where the empty top of the page is pressed; on December 31 and January 1 shells over
the top of the page again and again, the last ten seconds counted huge, at midnight a show of about forty seconds with
the year and "Happy New Year" drawn by sparks, and all of January 1 the page opens with the year drawn by sparks. A
press on a link, button or field, a key or scrolling makes a show step back (a touch on the empty top adds a shell
instead), typing ends it at once, its sheet never takes a tap, and an error or a lost graphics chip clears the page
(`node tests/fireworks.test.mjs`).

- Preview any day on any page: add `?holiday=newyear` (or `memorial`, `july4`, `labor`, `halloween`, `veterans`,
  `thanksgiving`, `christmas`) to the address.
- Turning a day off, other banner words, other dates: GrayCo CRM → 📣 Marketing → 🌐 Website → 🎄 Holiday themes
  (the `holidays` part of the site content, fields in `landing/edits.mjs`).
- A new day: one line in the calendar in `landing/holiday-head.mjs` (dates, banner words, colors, file name), its
  switches in `landing/edits.mjs`, and its file `holiday/<day>.js` calling `GCHoliday.day('<day>', { css, hero,
  footer, opening, press, change, shown })`. Rules for every day: drawn pieces only (no emoji, no picture files from
  elsewhere), only transform / opacity / clip-path move, nothing takes a tap, "reduce motion" gets the still version,
  no sound.
