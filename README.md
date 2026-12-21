# INSIGHT 5.0 (27–29 Jan 2027) – MES Keveeyam College

Plain HTML + CSS + JavaScript. No build step, no framework, no Wix scripts.

```
index.html          the page (generated layout, 1:1 with the Wix desktop design)
css/style.css       hand-written styles (fonts, buttons, hover states, header, sliders)
css/generated.css   positions / sizes / text styles for every element
js/main.js          header fade on scroll, speaker + gallery arrows, small-screen scaling
assets/people/      portraits cropped from the official INSIGHT 5.0 poster
assets/logos/       official KSHEC, MES and INSIGHT 5.0 logos
subjects/<track>/     track pages (Science, Media, Literature, Social Science, Technology) + subjects/ index
css/site.css        shared header navigation, footer and track-page styles
js/nav.js           Tracks dropdown + mobile menu
coordinators.html   standalone copy of the coordinators page (no longer embedded; the homepage renders them inline)
map.html            the Contact map (see "Map" below)
assets/waves/*.svg  the wavy section dividers
tools/download_images.py   copies every image from Wix to your own folder (see step 1)
```

## 1. Download the images BEFORE you delete the Wix site

The photos and logos are still loaded from Wix's image servers (`static.wixstatic.com`).
They will break if the Wix site is deleted, so run this once on a computer with internet:

    python3 tools/download_images.py

It saves everything to `assets/img/` and rewrites `index.html` to use the local files.
(Only the social-share preview image in the `<head>` stays as a link; point it at your own
domain once the site is live.)

## 2. Preview locally

    python3 -m http.server 8000      # then open http://localhost:8000

Opening `index.html` by double-click also works, except the embedded blocks (coordinators / map)
which browsers prefer to load over http.

## 3. Publish

Upload the whole folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, cPanel, S3 …).
`index.html` is the entry point.

## Things you should know

* **Map** – the original used Wix's built-in Google Map (grey style, pin, "Directions" bubble).
  Wix's key only works on Wix domains. `map.html` therefore shows a normal Google embed at the same
  location (10.8785987, 76.0772057, zoom 14) until you add your own free Google Maps JavaScript API
  key: open `map.html`, put it in `var API_KEY = '';`, and the exact grey-styled map with pin and
  "Directions" bubble appears.
* **Fonts** – Wix's licensed fonts (Lulo Clean, Avenir, Nimbus Sans Condensed) can't be copied.
  Closest free Google Fonts are used instead (Krona One, Nunito Sans, Archivo Narrow), so
  headings/body text look very close but not letter-for-letter identical. Poppins, Prompt and Anton
  are the real fonts. If you own licences, drop the font files in and change the three
  `--font-*` variables at the top of `css/style.css`.
* **Mobile** – phones (< 768 px wide) get a dedicated layout rebuilt from the original's Wix
  mobile layout (320 px design width, scaled to the screen by `js/main.js`; markup in `#m` in
  `index.html`, styles in `css/mobile.css`). Speakers and gallery are swipeable with arrows, the
  header hides on scroll-down and returns on scroll-up, and a back-to-top button appears.
  768-979 px screens use the desktop layout scaled down to fit.
* The "This website was built on Wix" banner is not included.
* Section buttons / menu pills scroll to the matching section of the page.


Content source: the official INSIGHT 5.0 poster PDF; registration links were decoded from its QR codes.

## Header and hero (v4)
- One full-width light-green (#A2C98A) header bar that scrolls with the page (`.site-hdr`, not sticky, built by `build/shared.py` `header()`); desktop inline nav with a Subjects dropdown and a single Register Now button; below 1024px a hamburger drawer (`js/nav.js`, phone layout in `js/main.js`).
- Hero: one primary button (Register Now) and two outline buttons (Abstract Submission, Submit Full Paper), a date badge, and a layered hero-bottom wave (`assets/waves/clean.svg`) and thin accent bands under the header.

## Typography, anchors, committee layout (v6)
- About: left-aligned body copy (max 720px, line-height 1.75), organiser block with hierarchy and a divider (`.ao*` in `css/site.css`, source `build/refine.css`).
- Anchors: all sections have `scroll-margin-top`; `#registration` is an alias for the Registration section; on phones `js/main.js` maps `#x` to `#x-m`.
- Coordinators: International Advisory and Organizing Committee are compact card grids (`.cs-dir`), 3/2/1 columns.

## Flow layout (v7)
- No fixed section heights or Wix pixel positioning remain on the desktop layout. Hero, Speakers, Registration, Gallery and Contact are generated as flow sections in `build/build2.py`; styles are in `build/flow.css` and `build/refine.css`, which `build2.py` copies into the end of `css/site.css` on every build (after the `/*==GEN==*/` marker). Do not hand-edit below that marker.
- The page is fluid from 768px up (no zoom scaling); below 768px the separate phone layout (`#m`) is used.
- Gallery: grid with "view all" and a lightbox (Esc, arrow keys, swipe). Photos are the local 290px thumbnails, so enlarged views are soft; add full-size originals to improve this.

## v10 – All-speakers dropdown
- `build/allspk.py` renders the "View all speakers" panel (30 people) under the speakers carousel; data in `build/rp.json` (extracted from RP_INSIGHT-5.0.pdf) plus poster data in `build/people.py`.
- Animated with a `grid-template-rows 0fr→1fr` transition (`.as-*` in `build/flow.css`), respects `prefers-reduced-motion`; without JS everything is visible. Toggle logic: end of `js/main.js`.
- Dr. Bindhu Nair has no bio (none supplied). Removed: Prof. Mamiyil Sabu, Dr. B. Krishnakumar, Dr. J. K. Vijayakumar.

## v11 – Speaker profile dialog + audit fixes
- "View profile" opens an accessible dialog (Esc, backdrop click, focus trap, scroll lock; bottom sheet on phones) from BOTH the carousel and the all-speakers grid. Data: `data/profiles.json` (built by `build/allspk.py`), loaded lazily on idle.
- Fonts consolidated: Anton, Poppins, Nunito Sans only (Prompt and Archivo Narrow removed); Nunito now loads weights 400–800 (previously only 300/800).
- Footer links on small screens have 40px+ touch targets.

## v12 – Speaker cards
Full-bleed photos, 232px compact cards (carousel + grid), clamped text, "View profile" pinned to the card bottom.

## v13 – speaker photos show the whole face (natural ratio, no forced crop)

## v14 – phone carousel: left arrow now points left (double flip removed)

## v15 – complete redesign
- New single responsive layout (no separate phone layout): `css/insight.css` (design tokens + components), `js/insight.js` (progressive enhancement), generated by `redesign/gen.py` from the same content data as before.
- Hero artwork cropped from the official poster (`assets/hero-*.webp`). Fonts: DM Sans + Inter (Google Fonts).
- Added `robots.txt`, `sitemap.xml`, `<dialog>` profile viewer and photo lightbox, speaker search, copy buttons for account details.
- Legacy CSS/JS (`style.css`, `generated.css`, `mobile.css`, `site.css`, `main.js`, `nav.js`) and `coordinators.html` are kept untouched for old links.

## v16 (design override)
Light editorial hero (typography + data-driven line map of speaker countries), self-hosted fonts (no Google Fonts), no blur/backdrop-filter, squarer radii, hero poster images and legacy CSS/JS removed. Regenerate with `python3 redesign/gen.py`.

## Campus Guide (`/campus-guide/`) & Updates
- Integrated `/campus-guide/` into v16 (desktop nav, mobile drawer, homepage `#campus-guide` section, footer, all `subjects/` pages, and `sitemap.xml`).
- Added offline caching via `campus-guide/sw.js` (precaches HTML, JS, CSS, `cg-mobile.css`, fonts, logos, icons) and `campus-guide/manifest.webmanifest` so the map stays available on delegates' phones without signal after first load.
- Added `campus-guide/cg-mobile.css` to fix mobile safe-area insets, touch targets (>= 44px), scrollable search dropdown, short landscape sheet heights, and desktop route-panel overlap.
- Updated Abstract Submission deadline from `08 December 2026` to `23 December 2026` on the homepage and all five subject pages.
