# Judex Labs Website & Documentation (`judexlabs.com`)

**PUBLIC, dual-licensed** repository powering [https://judexlabs.com](https://judexlabs.com) — the Judex Labs product portal, unified bilingual documentation (`/docs/*`, `/zh-cn/docs/*`), and Inquest privacy disclosures (`/privacy/inquest`, `/zh-cn/privacy/inquest`).

## Licensing & Brand Reservation

- **Documentation prose & site copy:** [Creative Commons Attribution 4.0 International (`CC BY 4.0`)](./LICENSE).
- **Source code, React / Rubric components, build scripts, & config examples:** [MIT License (`MIT`)](./LICENSE-MIT).
- **Trademarks & brand assets:** **All Rights Reserved** — see [`NOTICE`](./NOTICE). "Judex", "Judex Labs", "Inquest", "Remand", "Docket", the `06B` Meridian Split mark, favicons, and OpenGraph images are excluded from `CC BY 4.0` and `MIT`.
- **Self-hosted variable fonts:** `Inter` and `JetBrains Mono` bundled via `@fontsource-variable/*` under `SIL OFL-1.1`.

## Stack

- **App & Prerendering:** TanStack Start + TanStack Router + React 19 (prerendering 39 English routes, 39 Simplified Chinese routes, and flat `404.html`; slashless routing enforced via `wrangler.jsonc` `html_handling: "drop-trailing-slash"` and `src/server.ts` `resolveRedirect`).
- **UI & Styling:** Tailwind CSS v4 + Rubric (`@rubric` registry, `@base-ui/react` primitives, `motion`, pure neutral OKLCH tokens, Lucide icons, zero Paper/Vermilion overrides on UI chrome).
- **Docs & Search:** Build-time MDX (`@mdx-js/rollup`, `remark-frontmatter`, `remark-gfm`, `remark-mdx-frontmatter`, `rehype-slug`, `rehype-autolink-headings`, `@shikijs/rehype`, and `shiki`) for 66 bilingual MDX pages, pruned bilingual Pagefind search (`scripts/build-pagefind.mjs`), and build-time `llms.txt`, `llms-full.txt`, product `llms-full.txt`, and `sitemap.xml` (`scripts/build-static-endpoints.mjs`).
- **Hosting & Redirects:** Cloudflare Workers Static Assets (`wrangler.jsonc` with `run_worker_first: ["/api/*"]`, `src/server.ts`, `public/_redirects`, `public/_headers`), edge-cached `GET /api/versions` (npm + crates.io live versions with static fallbacks), and Cloudflare Edge Single Redirects documented in [`docs/cloudflare-redirects.md`](./docs/cloudflare-redirects.md).

## Repository Layout

- `src/routes/` — TanStack Router pages (`/`, `/inquest`, `/remand`, `/privacy`, `/privacy/inquest`, `/docs/*`, `/zh-cn/*`, `/404`).
- `src/content/docs/{en,zh-cn}/` — 66 bilingual MDX documentation pages (`inquest` and `remand`).
- `src/components/` — App shell, Rubric docs components (`src/components/rubric/`), Base UI primitives (`src/components/ui/`), and MDX components (`src/components/mdx/`).
- `src/data/` — Product copy, static upstream snapshots (`src/data/upstream/`), and Chrome Web Store legal disclosures + Chinese SHA-256 parity lock.
- `src/lib/` — Live versions API (`live-versions.ts`, `versions-api.ts`), redirect engine (`EDGE_REDIRECT_RULES`, `SAME_HOST_REDIRECTS`, `resolveRedirect`), `llms.txt` & `sitemap.xml` builders, MDX/Shiki/TOC pipeline, and Pagefind filter.
- `src/test/` — Post-build artifact, bilingual parity, upstream parity, and public-hygiene contract tests.
- `scripts/` — Post-build static endpoint and pruned Pagefind generators.
- `docs/cloudflare-redirects.md` — Cloudflare Free-plan Single Redirect Rules, DNS `AAAA 100::` cutover, and `curl -I` verification runbook.

## Prerequisites

- Node.js `>=22.18.0`
- `pnpm` (`12.30.1`)

## Local Development

```bash
pnpm install
pnpm dev
```

## Verification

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
