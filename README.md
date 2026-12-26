<div align="center">
  <a href="https://judexlabs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" />
      <img alt="Judex Labs" src="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" width="48" height="48" />
    </picture>
  </a>
  <h1>Judex Labs Website</h1>
  <p><strong>Organization portal, docs directory, legal disclosures, and machine-readable ecosystem indexes powering judexlabs.com.</strong></p>
  <p>
    <a href="https://judexlabs.com">judexlabs.com</a> &#183;
    <a href="https://judexlabs.com/docs">Docs Directory (EN)</a> &#183;
    <a href="https://judexlabs.com/zh-cn/docs">中文目录</a> &#183;
    <a href="https://judexlabs.com/ecosystem.json">ecosystem.json</a> &#183;
    <a href="https://judexlabs.com/llms.txt">llms.txt</a> &#183;
    <a href="https://judexlabs.com/llms-full.txt">llms-full.txt</a> &#183;
    <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
  </p>
</div>

**PUBLIC, dual-licensed** repository powering [https://judexlabs.com](https://judexlabs.com) — built with **TanStack Start**, **Rubric**, and Cloudflare Workers Static Assets.

## What Lives Here (Site Map)

| Surface                    | Routes                                                           | Notes                                                                                                                                                        |
| :------------------------- | :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Organization Portal**    | `/`, `/zh-cn`                                                    | 7-product directory across Core Pipeline and Craft & Foundation.                                                                                             |
| **Docs Directory**         | `/docs`, `/zh-cn/docs`                                           | Links directly to standalone product docs (`remand`, `inquest`, `miter`, `rubric`, `docket`, `rostra`).                                                      |
| **Legal & Privacy**        | `/privacy`, `/privacy/inquest`, `/privacy/docket` (+ `/zh-cn/*`) | Chrome Web Store disclosures sourced from `src/data/inquest-legal.json` and Docket policy from `src/data/privacy-docket.ts`, both with SHA-256 parity locks. |
| **Machine-Readable Index** | `/ecosystem.json`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml` | Static org directory, 7-product catalog, compact corpus, and hreflang sitemap.                                                                               |
| **Live Versions API**      | `GET /api/versions`                                              | Edge-cached live npm (`@judexlabs/inquest-mcp`, `@judexlabs/remand-lint`) and crates.io (`remand-cli`) versions.                                             |
| **Fallback Error Page**    | `/404.html`                                                      | Flat `noindex` recovery page with links to live product subdomains.                                                                                          |

## Architecture & Stack

- **App & Prerendering:** TanStack Start + TanStack Router + React 19 prerendering **11 HTML files** (5 English routes, 5 Simplified Chinese routes, and flat `404.html`). Slashless routing is enforced via `wrangler.jsonc` `html_handling: "drop-trailing-slash"` and `src/server.ts` `resolveRedirect`.
- **UI & Styling:** Tailwind CSS v4 + Rubric (`@base-ui/react` primitives, `motion`, pure neutral OKLCH tokens, Lucide icons, zero Paper/Vermilion overrides on UI chrome).
- **Static Endpoints:** `scripts/build-static-endpoints.mjs` emits `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, and `/ecosystem.json` (7-product catalog including `miter` live at `https://miter.judexlabs.com` and `rostra` live at `https://rostra.judexlabs.com`).
- **Hosting & Redirects:** Cloudflare Workers Static Assets (`wrangler.jsonc` with `run_worker_first: ["/api/*"]`, `src/server.ts`, deduplicated `public/_headers`), zero `public/_redirects` rules (unmatched paths serve `/404.html`), and 1 Cloudflare Edge Free-plan Single Redirect Rule (`www-to-apex`) documented in [`docs/cloudflare-redirects.md`](./docs/cloudflare-redirects.md).

## Repository Layout

```text
src/routes/                  # 9 TanStack Router pages (EN, ZH-CN, /404)
src/components/              # App shell, EcosystemSwitcher, Rubric theme switcher, Base UI primitives
src/config/                  # Site URLs, canonical routes, and external product docs directory
src/data/                    # Portal product metadata, inquest-legal.json, and SHA-256 parity lock
src/i18n/                    # Bilingual dictionaries, hub copy, locale & URL helpers
src/lib/                     # Ecosystem catalog, live versions API, redirects, llms/sitemap generators
src/test/                    # Post-build artifact, hygiene, and legal parity contract tests
scripts/                     # Static endpoint generator (build-static-endpoints.mjs)
docs/cloudflare-redirects.md # Minimal www-to-apex rule, DNS placeholder, judexlabs.dev alias, and curl checks
```

## Local Development & Verification

Prerequisites: **Node.js `>=22.18.0`** and **`pnpm@12.30.1`**.

```bash
pnpm install
pnpm dev      # Start local dev server
```

Always run `pnpm build` before `pnpm test` so post-build contract tests validate `./dist/client`:

```bash
pnpm build    # vp build && node scripts/build-static-endpoints.mjs
pnpm check    # vp check --deny-warnings (formatting, remand-lint, and type-aware TypeScript checks)
pnpm lint     # alias for vp check --deny-warnings
pnpm format   # vp fmt
pnpm test     # vp test (unit, contracts)
pnpm preview  # Serve ./dist/client locally with wrangler dev
```

## Deployment

Production assets and the Worker entry (`src/server.ts`) are served via Cloudflare Workers Static Assets (`wrangler.jsonc`). Only deploy after `pnpm build && pnpm check && pnpm test`:

```bash
pnpm deploy
```

## Licensing & Brand Reservation

- **Documentation prose & site copy:** [Creative Commons Attribution 4.0 International (`CC BY 4.0`)](./LICENSE).
- **Source code, React / Rubric components, build scripts, & config examples:** [MIT License (`MIT`)](./LICENSE-MIT).
- **Trademarks & brand assets:** **All Rights Reserved** — see [`NOTICE`](./NOTICE). &ldquo;Judex&rdquo;, &ldquo;Judex Labs&rdquo;, &ldquo;Inquest&rdquo;, &ldquo;Remand&rdquo;, &ldquo;Docket&rdquo;, the `06B` Meridian Split mark, favicons, and OpenGraph images are excluded from `CC BY 4.0` and `MIT`.
- **Self-hosted variable fonts:** `Inter` and `JetBrains Mono` bundled via `@fontsource-variable/*` under `SIL OFL-1.1`.

---

<p align="center">
  Part of <a href="https://judexlabs.com"><strong>Judex Labs</strong></a> &#183;
  <a href="https://github.com/judexlabs">All Projects</a> &#183;
  <a href="https://judexlabs.com/docs">Docs Directory</a> &#183;
  <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
</p>
