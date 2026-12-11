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

Regex denial of service (ReDoS) is not checked locally. It is covered by CodeQL
code scanning on GitHub (`js/redos`, `js/polynomial-redos`).

`nodejsscan` was evaluated and intentionally not adopted: it ships as a Python/pip
tool with no npm package, and this project is a fully static export (`output:
'export'` in `next.config.ts`) with no Node.js server or API routes for it to
scan, so it would add a second language toolchain to CI for no coverage this
project actually has.