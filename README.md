# Park finder

Answer questions, land on a national park, pack the ones you want to see and log the ones you have.

## Files

- `public/index.html`, `public/app.js`: the whole site (flowchart, themes, search, backpack, visit log)
- `public/guide.js`: what's special, best seasons and links for each park
- `worker.js`: accounts, plus the API that saves visits, backpack and theme to R2
- `wrangler.jsonc`: Cloudflare settings
- `public/photos.js`, `public/bounds.json`: adding visits from photos, with each park's outline
- `public/line.js`: routes from photos, snapped to paths by a Valhalla server (`MATCH_URL` in `wrangler.jsonc`), with
  trailheads from `data/trailheads.json`
- `public/about.html`: the landing page, at `/about`
- `test/`: tests for the photo import
- `e2e/`: browser smoke tests for the page

## Tests and types

    npm test
    npm run e2e
    npm run typecheck

The first time, run `npx playwright install chromium` for `npm run e2e`. All three run on every push before QA deploys. To refresh park outlines from the Park Service, run
`npm run bounds`. Trailheads rebuild themselves monthly (`.github/workflows/trailheads.yml`); to do it by hand, run
`npm run trailheads`. After updating `exifr` or `leaflet`, run `npm run vendor` to copy them into `public/vendor`.

## Run it on your computer

    npm install
    npm run dev

Open it as `http://localhost:8787`, not `127.0.0.1`, or passkeys won't work. Data goes to a local
stand-in for R2, so nothing touches your Cloudflare account.

## Put it online

The site runs at https://nps.weekendwanderings.com, set in `wrangler.jsonc`. The domain has to be
active in the same Cloudflare account, with no existing CNAME record for `nps`. Deploying creates
the DNS record and certificate.

Turn on R2 in the Cloudflare dashboard, then run this once:

    npm install
    npx wrangler login
    npm run setup

That creates the R2 bucket and two rules that clear out used sign-in data. Then:

    npm run deploy:production

## QA and automatic deploys

| | Address | Worker and bucket |
|---|---|---|
| QA | https://qa-nps.weekendwanderings.com | `park-finder-qa` |
| Production | https://nps.weekendwanderings.com | `park-finder` |

QA has its own accounts and visits, so nothing done there touches real data. Every push to `main`
deploys to QA, checks QA, then deploys to production (`.github/workflows/deploy.yml`).

Set it up once:

1. On your computer, create QA: `npm run setup:qa`, then `npm run deploy:qa`.
2. In Cloudflare, create an API token from the "Edit Cloudflare Workers" template. Under Account
   resources include this account, and under Zone resources include the `weekendwanderings.com`
   zone. It needs both: a token with only the zone's "Workers Editor" permission fails with "No
   access to the specified service".
3. In GitHub, under Settings > Secrets and variables > Actions, add `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`.
4. In GitHub, under Settings > Environments, create `production` and add yourself under Required
   reviewers. Without this, production deploys as soon as QA passes.

Pull requests get the same type check and tests (`.github/workflows/ci.yml`). Dependabot opens weekly
update PRs (`.github/dependabot.yml`); one whose updates are all patches or minors from 1.0 up merges
itself once they pass, and so deploys. Others, and exifr or Leaflet (run `npm run vendor` on the PR),
wait for you. With a `PAT_TOKEN` Dependabot secret (`gh secret set PAT_TOKEN --app dependabot`) the
merge counts as yours and GitHub Actions updates can merge too; without it, CI starts Deploy itself.

To see which commit is live, open `/version.txt` on either site. Don't also connect the repo to
Workers Builds in Cloudflare, or every push deploys twice and skips QA.

## Routes

Routes from photos are snapped to paths by a [Valhalla](https://github.com/valhalla/valhalla) server,
set as `MATCH_URL` in `wrangler.jsonc` (in both places). It starts as the free public server run by
FOSSGIS, which asks for fair use and promises nothing. To run your own, use Valhalla's Docker image
with a US OpenStreetMap extract (about 8–16 GB of memory), rebuild it monthly, and change `MATCH_URL`.
Only `/route` with `costing: pedestrian` is used. Trailheads (nodes tagged `highway=trailhead`, and car
parks named for a trail) are in `data/trailheads.json`, which `npm run trailheads` builds from the public
[Overpass](https://overpass-api.de) server. That server refuses Cloudflare, so the Worker can't ask it
directly. Run it again a few times a year. Maps use OpenTopoMap's tiles.

## Accounts

Accounts use passkeys (Face ID, fingerprint or device PIN), so there is no password or email.
Recording a visit needs an account. The quiz, search, themes and backpack don't, and a backpack
filled before signing up moves into the account.

- **Changing the web address locks out every existing account**, because passkeys are tied to it.
  The `workers.dev` address is turned off in production so nobody signs up on the wrong one. QA
  has it on only so the deploy check can get past Bot Fight Mode on the domain.
- There is no recovery by email. Someone who loses their passkey loses access to the account.

## Change things

- Questions: edit `TREE` in `public/app.js`
- Parks: edit `PARKS`; the third field picks the drawing and is searchable
- Park pages: edit `public/guide.js`; `*` marks a best season
- Themes: add a `[data-look=name]` colour block and its name in `LOOKS`

Adding `data-preview` to the `<html>` tag runs the page with no server: accounts are pretend and
everything stays in the browser.

Based on the flowchart shared in r/nationalparks (version 1.0, 2026.12).
