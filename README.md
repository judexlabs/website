<div align="center">
  <a href="https://judexlabs.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" />
      <img alt="Judex Labs" src="https://raw.githubusercontent.com/judexlabs/.github/release/brand/judex-mark-light.svg" width="48" height="48" />
    </picture>
  </a>
  <h1>Judex Labs Website</h1>
  <p><strong>Unified product portal, bilingual documentation hub, and agent-ready <code>/llms.txt</code> corpus powering judexlabs.com.</strong></p>
  <p>
    <a href="https://judexlabs.com">judexlabs.com</a> &#183;
    <a href="https://judexlabs.com/docs">Docs (EN)</a> &#183;
    <a href="https://judexlabs.com/zh-cn/docs">中文文档</a> &#183;
    <a href="https://judexlabs.com/llms.txt">llms.txt</a> &#183;
    <a href="https://judexlabs.com/llms-full.txt">llms-full.txt</a> &#183;
    <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
  </p>
</div>

**PUBLIC, dual-licensed** repository powering [https://judexlabs.com](https://judexlabs.com) — built with **TanStack Start**, **Rubric**, **Pagefind**, and Cloudflare Workers Static Assets.

## What Lives Here (Site Map)

| Surface                     | Routes                                                                                | Notes                                                              |
| :-------------------------- | :------------------------------------------------------------------------------------ | :----------------------------------------------------------------- |
| **Product Pages**           | `/`, `/inquest`, `/remand` (+ `/zh-cn/*`)                                             | Bilingual landing pages and verification pipeline overview.        |
| **Unified Documentation**   | `/docs/*`, `/zh-cn/docs/*`                                                            | 66 bilingual MDX documentation pages with pruned Pagefind search.  |
| **Machine-Readable Corpus** | `/llms.txt`, `/llms-full.txt`, `/docs/{inquest,remand}/llms-full.txt`, `/sitemap.xml` | Generated at build time for coding agents and search crawlers.     |
| **Legal & Privacy**         | `/privacy`, `/privacy/inquest`, `/zh-cn/privacy/inquest`                              | Chrome Web Store disclosures with SHA-256 bilingual parity lock.   |
| **Live Versions API**       | `GET /api/versions`                                                                   | Edge-cached live npm and crates.io versions with static fallbacks. |

## Architecture & Stack

- **App & Prerendering:** TanStack Start + TanStack Router + React 19 (prerendering 39 English routes, 39 Simplified Chinese routes, and flat `404.html`; slashless routing enforced via `wrangler.jsonc` `html_handling: "drop-trailing-slash"` and `src/server.ts` `resolveRedirect`).
- **UI & Styling:** Tailwind CSS v4 + Rubric (`@rubric` registry, `@base-ui/react` primitives, `motion`, pure neutral OKLCH tokens, Lucide icons, zero Paper/Vermilion overrides on UI chrome).
- **Docs & Search:** Build-time MDX (`@mdx-js/rollup`, `remark-frontmatter`, `remark-gfm`, `remark-mdx-frontmatter`, `rehype-slug`, `rehype-autolink-headings`, `@shikijs/rehype`, and `shiki`) for 66 bilingual MDX pages, pruned bilingual Pagefind search (`scripts/build-pagefind.mjs`), and build-time `llms.txt`, `llms-full.txt`, product `llms-full.txt`, and `sitemap.xml` (`scripts/build-static-endpoints.mjs`).
- **Hosting & Redirects:** Cloudflare Workers Static Assets (`wrangler.jsonc` with `run_worker_first: ["/api/*"]`, `src/server.ts`, `public/_redirects`, `public/_headers`), edge-cached `GET /api/versions`, and Cloudflare Edge Single Redirects documented in [`docs/cloudflare-redirects.md`](./docs/cloudflare-redirects.md).

## Repository Layout

```text
src/routes/                 # TanStack Router pages (EN, ZH-CN, /404)
src/content/docs/{en,zh-cn}/ # 66 bilingual MDX documentation pages
src/components/             # App shell, Rubric docs components, Base UI primitives, MDX nodes
src/data/                   # Product copy, upstream snapshots, legal disclosures + SHA-256 lock
src/lib/                    # Live versions API, redirects, llms.txt/sitemap, MDX/Pagefind helpers
src/test/                   # Post-build artifact, bilingual parity, and hygiene contract tests
scripts/                    # Static endpoint and pruned Pagefind generators
docs/cloudflare-redirects.md # Cloudflare redirect rules, DNS cutover, and curl verification runbook
```

## Local Development & Verification

Prerequisites: **Node.js `>=22.18.0`** and **`pnpm@12.30.1`**.

```bash
pnpm install
pnpm dev      # Start local dev server
```

Always run `pnpm build` before `pnpm test` so post-build contract tests validate `./dist/client`:

```bash
pnpm build    # vp build, static endpoints (llms.txt / sitemap.xml / 404.html), and pruned Pagefind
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
  <strong>Judex Labs Ecosystem:</strong>
  <a href="https://judexlabs.com">judexlabs.com</a> &#183;
  <a href="https://github.com/judexlabs/docket">docket</a> &#183;
  <a href="https://github.com/judexlabs/remand">remand</a> &#183;
  <a href="https://github.com/judexlabs/inquest">inquest</a> &#183;
  <a href="https://github.com/judexlabs/assize">assize</a> &#183;
  <a href="https://github.com/judexlabs/miter">miter</a> &#183;
  <a href="https://github.com/judexlabs/rubric">rubric</a> &#183;
  <a href="https://github.com/judexlabs/website">website</a>
</p>
