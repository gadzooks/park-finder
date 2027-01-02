# Park finder

A mobile-first site for choosing, packing and logging US national parks. Live at
https://nps.weekendwanderings.com. See `README.md` for setup and deployment.

## Files

- `public/index.html`: markup and CSS
- `public/about.html`: the landing page at `/about`, a plain page with no script but the theme. Its signs and stamps
  are copies of what `sign()` and `stamp()` draw, and its theme colours are copied from `index.html`: keep them in step
- `public/start.html`: a shorter landing page at `/start` (hero, benefits, how it works, a closer look at park pages
  and the backpack, facts, privacy, FAQ, closing call) with one action, Start the quiz. Not linked yet. Its signs,
  stamp, drawings and theme colours are copies from `about.html`: keep them in step. Its FAQ says it is free for now
- `public/app.js`: all page code, with the quiz (`TREE`) and park list (`PARKS`). A module, type checked
  with looser settings (`tsconfig.page.json`); `types/page.d.ts` describes the globals `guide.js` leaves
- `public/guide.js`: per-park facts, seasons and links, as plain text blocks
- `public/photos.js`: turns photos into visits (read metadata, match to a park, group into trips and
  hikes). An ES module the page imports only when someone opens "Add from photos"
- `public/line.js`: routes from photos (pack the points, snap legs to paths, miles, GPX, checks). No
  imports, so the page, `photos.js` and `worker.js` all share it
- `data/trailheads.json`: US trailheads from OpenStreetMap, built by `npm run trailheads`, imported by `worker.js`
- `public/bounds.json`: each park's outline, built by `npm run bounds` (`scripts/bounds.js`) from the
  Park Service's public boundary data
- `public/vendor/`: copies of exifr's lite build and Leaflet 1.9 (`leaflet.js`, `leaflet.css`), made by
  `npm run vendor`. A test fails if they drift from the installed versions
- `test/`: `node:test` tests for `photos.js` and `line.js`. `test/jpeg.js` builds JPEGs with EXIF data, so there are no photo files
- `e2e/`: Playwright smoke tests for the page, at 390px in preview mode. `e2e/site.js` serves `public/` itself, so
  they need no server
- `worker.js`: passkey accounts, the R2 API, and `/api/match`, which snaps routes to paths through Valhalla
- `wrangler.jsonc`: Cloudflare settings for production, with QA under `env.qa`
- `.github/workflows/deploy.yml`: push to `main` goes to QA, then production
- `.github/workflows/ci.yml`: type check and tests on every pull request. A Dependabot PR
  (`.github/dependabot.yml`, weekly) merges itself once they pass, major versions included, and so deploys
  (`@types/node` majors aren't offered: bump it with Node). exifr and Leaflet come in their own PR, which needs `npm run vendor`
- `.github/workflows/trailheads.yml`: monthly, rebuilds `data/trailheads.json`, commits it to `main` if it changed and
  starts Deploy (a push made by a workflow doesn't start one itself)

## Principles

- **Mobile first.** Design at 390px wide, then add columns with `min-width` queries. No sideways
  page scroll at 360px. Touch targets are at least 44px, inputs at least 16px.
- **Minimal code.** Plain HTML, CSS and JavaScript with no framework and no build step. The runtime
  dependencies are `@simplewebauthn/server`, `exifr` and `leaflet` (both copied into `public/vendor`, so
  still no build step). Ask before adding another.
- **Plain words.** Short labels, sentence case, no jargon.

## Design choices

- Parks appear as slanted park signs, drawn in SVG by `scene()` and `sign()`. No photos, no
  National Park Service logo or arrowhead, and keep the "not affiliated" line in the footer.
- Answers are arrow-shaped buttons. Park signs sit directly under them, and any can be tapped at any
  time. There are Back and Start over buttons, not a breadcrumb trail (it confused people).
- The title goes home (the quiz). A wooden dock sits at the bottom with the three main jobs (flush to the edge on phones, floating from 600px): Find,
  Add to passport (`#photos`, it reads photos but never adds them) and Passport. The backpack lives in the account menu and is a pop-up, not a page.
- Find has sub-tabs Quiz, Search, Map and Months, shown only on Find. They and the passport's looks
  (`.peaks`) are drawn as a mountain range: the chosen one is the tallest peak, with snow. Search covers name,
  state, scenery, quiz answers and what makes a park special. Map is a tile map (one square per
  state, plus territories) with a state list for anyone who can't tap the small tiles. Months uses
  the best months in `guide.js` and opens on the current month.
- Each park has its own page at `#park-id`, so it can be shared and the browser's Back button works.
  Order: what's special, best times, links, visits, quiz path. Pack and Log visit sit beside the sign.
- Best times always show all four seasons with a reason for each, because many parks are good
  year-round for different things. `*` in `guide.js` marks the best ones. Say so when a season is unsafe.
- The to-do list is a backpack: "Pack", "Packed", "Pick my next trip". On a park page, Pack and
  Log visit are icon buttons on either side of the sign.
- The account button at the top right (hiker icon and name, or "Sign in") carries the backpack's count
  on the hiker's pack, and packed parks fly into it. It opens settings: backpack, account and theme. The passport (`#passport`, from the dock) shows visits
  grouped by year, newest first, in three looks they can switch between (Trail, Stamp book, Years),
  saved in the browser. Busy years get their own layout in each look: a fanned deck, a crowded
  page of stamps, or a row to swipe. `#passport/sample` is an example with made-up trips.
- Add from photos and Share sit at the top of your own passport. Signed out, it asks for an account.
- Add to passport (`#photos`) explains itself with an animated scene: the hiker's phone and a cabin for
  our server, with photos, the day and place, park outlines and the trip tag moving between them in five
  steps (20 s, 4 s each, all on one CSS clock), under a full-width "Choose photos" button that stays above the fold. Numbered buttons jump to a step and Pause stops it. Under
  reduced motion it is a still picture and a numbered list. Each caption says where it happens, and the
  page ends with what stays on the phone and what is saved. Keep both true if the photo code changes.
- "Add from photos" reads each photo's date and GPS position in the browser. Photos are
  never uploaded. Photos within 1 km of a park's edge count, and photos in the same park with at most
  two days between them make one trip, saved as an exact date (its first day). A trip near a logged
  exact date is marked as already there. Otherwise it offers to replace a rough visit to that park:
  the same year, then the decade, then "not sure". Signed out, it asks for an account and saves after.
- Photos outside parks, with at most a day and 15 km between neighbours, make hikes. They are saved
  only as routes (`other/<date>`), never as visits, and start unticked.
- A route is where and when each photo of a trip was taken (`public/line.js` has the format), saved
  only if the person keeps "Also save the routes" ticked or ticks a hike. Rows draw it straight from
  photo to photo on the phone. Its points leave the phone only when it is opened or saved: then
  `/api/match` asks Valhalla (`MATCH_URL`, the free FOSSGIS server for now) for walking paths between
  neighbouring photos, and keeps a path only if it starts and ends within 100 m of the photos and isn't
  a long way round. Other legs stay straight and dashed; driven legs and nights get none. Each walk (photos
  joined on foot, of more than one spot) also gets a path from the nearest trailhead within 2.5 km to its first photo
  and from its last photo back to that trailhead (or the nearest one to it), from `data/trailheads.json` (`npm run trailheads`, OpenStreetMap through Overpass, which won't
  answer Cloudflare, so the Worker can't ask it). The map says
  this part is a guess. A saved route without `ends` is looked up again when its owner opens it.
- A route opens in a pop-up map: Leaflet, loaded only then, with OpenTopoMap's tiles and their credit.
  The line, dots and dark-theme tiles are styled with CSS variables. It has the summary ("About 0.4 mi
  · Kayenta Trail · 9:00 to 9:27 · 4 spots"), Download GPX and Remove route. Routes show as a Route
  button on a visit on the park page, and under your own passport as "Other hikes". Share links and
  `/api/share` leave routes out.
- A share link (`#share/<code>`) shows the same passport, read-only, plus their backpack.
- Themes are `[data-look]` colour blocks. Use the CSS variables for everything except the park
  drawings. Check new screens in all four themes.
- The landing page (`/about`, linked from the footer) is what someone not signed in sees first: `/` with no hash sends
  them there, once per tab (it marks the tab in `sessionStorage`, so its links go into the app). Links to a park, a
  passport or a share link go straight in. It shows the main features in the same colours, font and
  drawings, laid out more like a product page. It opens in the theme chosen in the app; its theme buttons only preview.
  When a main feature changes, change its section there too, and on `/start` if it is mentioned there.
- Type is the "National Park" Google font. Motion is small and off under `prefers-reduced-motion`.

## Behaviour to keep

- The quiz, search, park pages, themes and backpack work signed out. Only logging a visit asks for
  an account, and the visit being added is saved after sign-up.
- Visits can be an exact date, a year (`2019`), a decade (`1990s`) or `unsure`. Repeats of a rough
  date get `~2`, `~3`.
- Each visit and packed park is its own empty R2 object, and each route its own small JSON object, so
  two devices can't overwrite each other. Removing a visit removes its route.
- Changes save in the browser first, then sync through `queue`.
- The theme is saved to the account. On sign-in the account's theme wins; a new account keeps the
  current one.
- Accounts are passkeys. They are tied to the domain, so changing it locks everyone out.
- Cahokia Mounds is in the quiz but is not a national park, so it is left out of the count of 64.

## Content rules

- Only link to pages known to exist. Don't guess blog addresses.
- Leave out fees, hours, reservation rules and closures, which go stale. Link to the park's official
  site for those.
- Don't link to the owner's own blog unless asked.

## Deploying

- Never deploy to production by hand when a push will do. A push to `main` runs the type check and tests, deploys QA, runs
  `scripts/check.sh` on QA's `workers.dev` address, then production (not checked), which waits
  for approval if reviewers are set. Bot Fight Mode on the domain blocks checks from GitHub.
- QA and production have separate Workers, R2 buckets, accounts and domains. A new binding has to be
  added in both places in `wrangler.jsonc`.
- The workflow must not run on pull requests: the repo is public and the job holds a Cloudflare token.

## Working on it

- Run `npm run dev` and open `http://localhost:8787`. Plain `wrangler dev` breaks passkeys.
- `<html data-preview>` runs the page with no server and pretend accounts. Never deploy it.
- `npm test` runs the unit tests, `npm run e2e` the browser smoke tests, and `npm run typecheck` checks
  the files that start with `// @ts-check` (`worker.js` and `app.js` each have their own tsconfig). CI runs
  all three before deploying QA.
- The smoke tests cover sign-up, sign-in, a rough date, packing, photos, the passport looks, themes, the landing page and
  sideways scroll at 360px. Add to them when a change adds a screen or a flow. Passkeys only work on the
  real site, so check a real sign-in by hand after changing accounts.

## Tooling check

Plain JavaScript with `// @ts-check`, no build step and no framework is a deliberate choice. After each
change, look again at whether it still fits, and end the summary with one line: "Tooling check: still
fine" or what has changed. Revisit TypeScript files with a build step, or a UI framework, when any of
these is true:

- `public/app.js` passes about 2,500 lines or 120 KB (`wc -lc public/*.js worker.js`)
- there is a second page that shares UI with the first
- more than one person works on it regularly
- a bug reached production that strict types or the smoke tests would have caught
- a dependency arrives that can only be used through a bundler
