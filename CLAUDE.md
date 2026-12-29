# Park finder

A mobile-first site for choosing, packing and logging US national parks. Live at
https://nps.weekendwanderings.com. See `README.md` for setup and deployment.

## Files

- `public/index.html`: markup, CSS and all page code, with the quiz (`TREE`) and park list (`PARKS`)
- `public/guide.js`: per-park facts, seasons and links, as plain text blocks
- `worker.js`: passkey accounts and the R2 API
- `wrangler.jsonc`: Cloudflare settings for production, with QA under `env.qa`
- `.github/workflows/deploy.yml`: push to `main` goes to QA, then production

## Principles

- **Mobile first.** Design at 390px wide, then add columns with `min-width` queries. No sideways
  page scroll at 360px. Touch targets are at least 44px, inputs at least 16px.
- **Minimal code.** Plain HTML, CSS and JavaScript with no framework and no build step. The only
  runtime dependency is `@simplewebauthn/server`. Ask before adding another.
- **Plain words.** Short labels, sentence case, no jargon.

## Design choices

- Parks appear as slanted park signs, drawn in SVG by `scene()` and `sign()`. No photos, no
  National Park Service logo or arrowhead, and keep the "not affiliated" line in the footer.
- Answers are arrow-shaped buttons. Park signs sit directly under them, and any can be tapped at any
  time. There are Back and Start over buttons, not a breadcrumb trail (it confused people).
- Quiz and Direct search are separate tabs. Search covers name, state, scenery, quiz answers and
  what makes a park special.
- Each park has its own page at `#park-id`, so it can be shared and the browser's Back button works.
  Order: what's special, actions, best times, links, visits, quiz path.
- Best times always show all four seasons with a reason for each, because many parks are good
  year-round for different things. `*` in `guide.js` marks the best ones. Say so when a season is unsafe.
- The to-do list is a backpack: "Pack it", "Packed", "Pick my next trip".
- A signed-in person sees a hiker icon and their name.
- Themes are `[data-look]` colour blocks. Use the CSS variables for everything except the park
  drawings. Check new screens in all four themes.
- Type is the "National Park" Google font. Motion is small and off under `prefers-reduced-motion`.

## Behaviour to keep

- The quiz, search, park pages, themes and backpack work signed out. Only logging a visit asks for
  an account, and the visit being added is saved after sign-up.
- Visits can be an exact date, a year (`2019`), a decade (`1990s`) or `unsure`. Repeats of a rough
  date get `~2`, `~3`.
- Each visit and packed park is its own empty R2 object, so two devices can't overwrite each other.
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

- Never deploy to production by hand when a push will do. A push to `main` deploys QA, runs
  `scripts/check.sh` on QA's `workers.dev` address, then production (not checked), which waits
  for approval if reviewers are set. Bot Fight Mode on the domain blocks checks from GitHub.
- QA and production have separate Workers, R2 buckets, accounts and domains. A new binding has to be
  added in both places in `wrangler.jsonc`.
- The workflow must not run on pull requests: the repo is public and the job holds a Cloudflare token.

## Working on it

- Run `npm run dev` and open `http://localhost:8787`. Plain `wrangler dev` breaks passkeys.
- `<html data-preview>` runs the page with no server and pretend accounts. Never deploy it.
- There is no test suite. Before pushing, check sign-up, sign-in, a rough date, packing, and a park
  page at 390px.
