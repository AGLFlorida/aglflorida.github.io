# AGLFlorida.github.io

## Installation

To get started with this project, clone the repository and install the dependencies:

```bash
git clone https://github.com/1shooperman/1shooperman.github.io.git
cd 1shooperman.github.io
npm install
```

## Usage

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploying to Cloudflare

`.github/workflows/deploy-cloudflare.yml` serves the static export from a
Cloudflare Worker on the `aglflorida.com` custom domain (`wrangler.jsonc`, response
headers in `public/_headers`). There is no `workers.dev` URL.

- Manual: run the workflow from the Actions tab. Enter a release version such as
  `1.2.3` (no `v` prefix) in `ref`, or leave it empty to deploy `main`. Any other
  branch is refused, because every deploy goes to production.
- Automatic: every Friday it rebuilds the release marked "Latest".

It needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository
secrets. To preview the Worker locally:

```bash
npm run build
npx wrangler dev
```

## Contact form

The form posts to `/api/contact`, handled by the Worker in `worker/` (every other path is
served from static assets). The Worker checks the honeypot and field lengths, verifies the
Cloudflare Turnstile token with `siteverify`, then emails the message through the
Email Service `EMAIL` binding with `Reply-To` set to the sender. Any verification failure
rejects the message, and nothing is auto-replied.

Production needs:

- `TURNSTILE_SECRET_KEY` and `CONTACT_TO_EMAIL` Worker secrets (`npx wrangler secret put <NAME>`).
  `CONTACT_TO_EMAIL` must be a verified destination address in Cloudflare.
- The `NEXT_PUBLIC_TURNSTILE_SITE_KEY` repository variable (the public widget key).
- The sender domain onboarded to Email Service. Do not enable Email Routing on the apex.

To try it locally, create `.dev.vars` (ignored by git) with Turnstile's dummy secret, which
accepts Turnstile's dummy site key (`1x00000000000000000000AA`).

- `next dev` falls back to that key. A production build (`npm run build`) does not, so build
  with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set to it.
- `wrangler dev` simulates the email and logs it instead of sending.

`.dev.vars`:

```
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
CONTACT_TO_EMAIL=you@example.com
```

## Preview on GitHub Pages

`.github/workflows/nextjs.yml` deploys `main` to `https://aglflorida.github.io` as a
preview. It builds with `NEXT_PUBLIC_NOINDEX=true`, which adds a `noindex, nofollow`
robots meta tag so search engines do not index a duplicate of production. The
Cloudflare build does not set it.

Two things would silently defeat it: a page that exports its own `robots` metadata
(it replaces the root value), and a `Disallow` in `public/robots.txt` (crawlers could
no longer read the tag).

## Quality and security gates

These run in CI (`.github/workflows/ci.yml`) and can also be run locally:

```bash
npm run lint          # biome lint and format check, including the security rules in tools/
npm run lint:fix      # apply biome's safe fixes and formatting
npm run test
npm run validate:schemas
npm run check:unicode
npm run check:dupes   # jscpd copy-paste detection, see .jscpd.json
npm run compile
npm run build
```

Biome does not replace every `eslint-config-next` rule. Known gaps include
`react-hooks/set-state-in-effect`, other React Compiler rules, and
`@next/next/no-html-link-for-pages`.

`tools/biome-security/detect-object-injection.grit` flags bracket access, assignment and
`delete` with a non-literal key. It is scoped to `worker/` (tests excluded), where user input is
handled, because it would be noisy in the rest of the code. Use a fixed property name or a
`Map` instead of a dynamic key. A variable array index (`items[i]`) is flagged too; use
`items.at(i)`.

Regex denial of service (ReDoS) is not checked locally. It is covered by CodeQL
code scanning on GitHub (`js/redos`, `js/polynomial-redos`).

`nodejsscan` was evaluated and intentionally not adopted: it ships as a Python/pip
tool with no npm package, and this project is a fully static export (`output:
'export'` in `next.config.ts`) with no Node.js server or API routes for it to
scan, so it would add a second language toolchain to CI for no coverage this
project actually has.