# Park finder

Answer questions, land on a national park, pack the ones you want to see and log the ones you have.

## Files

- `public/index.html`: the whole site (flowchart, themes, search, backpack, visit log)
- `worker.js`: accounts, plus the API that saves visits, backpack and theme to R2
- `wrangler.jsonc`: Cloudflare settings

## Run it on your computer

    npm install
    npm run dev

Open it as `http://localhost:8787`, not `127.0.0.1`, or passkeys won't work. Data goes to a local
stand-in for R2, so nothing touches your Cloudflare account.

## Put it online

Turn on R2 in the Cloudflare dashboard, then:

    npx wrangler login
    npx wrangler r2 bucket create park-finder
    npx wrangler r2 bucket lifecycle add park-finder old-challenges challenges/ --expire-days 1
    npx wrangler r2 bucket lifecycle add park-finder old-sessions sessions/ --expire-days 180
    npm run deploy

The two lifecycle lines clear out used sign-in data.

## Accounts

Accounts use passkeys (Face ID, fingerprint or device PIN), so there is no password or email.
Recording a visit needs an account. The quiz, search, themes and backpack don't, and a backpack
filled before signing up moves into the account.

- **Pick the web address before people sign up.** Passkeys are tied to it, so moving from
  `workers.dev` to your own domain locks out every existing account.
- There is no recovery by email. Someone who loses their passkey loses access to the account.

## Change things

- Questions: edit `TREE` in `public/index.html`
- Parks: edit `PARKS`; the third field picks the drawing and is searchable
- Themes: add a `[data-look=name]` colour block and its name in `LOOKS`

Adding `data-preview` to the `<html>` tag runs the page with no server: accounts are pretend and
everything stays in the browser.

Based on the flowchart shared in r/nationalparks (version 1.0, 2026.12).
