# AGENTS.md — Judex Labs Website

## Visibility & Dual Licensing

`judexlabs/website` is a **PUBLIC, dual-licensed** repository powering `https://judexlabs.com` (including localized `/zh-cn/*` routes and unified documentation under `/docs/*` and `/zh-cn/docs/*`). Every tracked file, comment, test fixture, and commit message is publicly visible.

- **Documentation prose & site copy:** Creative Commons Attribution 4.0 International (`CC BY 4.0`, see `LICENSE`).
- **Source code, React / Rubric components, build scripts, & config examples:** MIT License (`MIT`, see `LICENSE-MIT`).
- **Trademarks & brand assets:** **All Rights Reserved** (see `NOTICE`). "Judex", "Judex Labs", "Inquest", "Remand", "Docket", the `06B` Meridian Split mark, favicons (`public/favicon.svg`, `public/icon-512.png`, `public/apple-touch-icon.png`), and OpenGraph images (`public/og-image.png`) are excluded from `CC BY 4.0` and `MIT`.
- **Self-hosted variable fonts:** `Inter` and `JetBrains Mono` via `@fontsource-variable/*` under `SIL OFL-1.1`.

## Stack & Architecture

- **Framework & routing:** TanStack Start + TanStack Router + React 19 with full static prerendering (`ALL_PRERENDER_ROUTES`: 39 English canonical routes + 39 Simplified Chinese canonical routes + flat `/404.html`; slashless routing enforced via `wrangler.jsonc` `html_handling: "drop-trailing-slash"` and `src/server.ts` `resolveRedirect`).
- **UI & styling:** Tailwind CSS v4 + Rubric (`@rubric` registry, `@base-ui/react` primitives, `motion`, pure neutral OKLCH tokens in `src/styles/global.css`, `lucide-react` icons, and zero Paper/Vermilion overrides on UI chrome).
- **Docs & search:** Build-time MDX (`@mdx-js/rollup`, `remark-frontmatter`, `remark-gfm`, `remark-mdx-frontmatter`, `rehype-slug`, `rehype-autolink-headings`, `@shikijs/rehype`, and `shiki`) across 66 bilingual MDX pages in `src/content/docs/{en,zh-cn}/`, pruned bilingual Pagefind (`scripts/build-pagefind.mjs`), and build-time `llms.txt`, `llms-full.txt`, product `llms-full.txt`, and `sitemap.xml` (`scripts/build-static-endpoints.mjs`).
- **Edge & hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc` with `html_handling: "drop-trailing-slash"`, `not_found_handling: "404-page"`, and `run_worker_first: ["/api/*"]`), `src/server.ts` (security headers, `resolveRedirect`, and edge-cached `GET /api/versions` querying npm + crates.io with static fallbacks), static `/ecosystem.json` emitted by `scripts/build-static-endpoints.mjs` from `src/lib/ecosystem/catalog.ts` with CORS and caching headers in `public/_headers`, `public/_redirects` (12 ordered same-host `301` rules), and Cloudflare Edge Single Redirects documented in `docs/cloudflare-redirects.md`.

## Strict Self-Containment & Public Hygiene

- Keep this repository completely self-contained: never add relative workspace `file:` dependencies, sibling workspace overrides, or build-time reads from sibling repositories.
- Never import or reference private repository internals, unpublished private packages, internal audit heuristics, scoring algorithms, theme-normalization internals, secrets, pairing tokens, `.env*` files (except `.env.example` if present), or local absolute filesystem paths.
- Brand assets in `public/` are one-time copied/derived static files.
- Always run `git status` and `git diff` before committing or pushing to verify no secrets, private references, or machine paths are staged.

## Legal & Store-Listing Parity

- Keep `/privacy/inquest` and `src/data/privacy-extension.ts` (sourced from `src/data/upstream/inquest-extension.json`) strictly aligned with the Chrome Web Store listing (`CHROMEWEBSTORE.md`): 7-row data disclosure table, 8-row ordered permissions table, and 3 Chrome Data Use certifications.
- Keep `/zh-cn/privacy/inquest` (`src/data/privacy-extension-zh.ts`) locked by `sourceSha256` (`hashLegalSource` / `verifyChineseLegalParity`) against the English legal source and retain the controlling-English notice.
- Operator is **Judex Labs** (independent developer project; do not invent corporate registrations).
- Contact emails: `privacy@judexlabs.com`, `support@judexlabs.com`, `social@judexlabs.com`.
- Support email retention: max 3 months after resolution (or deleted earlier on request). Global user-rights response: within 30 days.
- Do not fabricate launch availability: update Chrome Web Store release status and static fallback snapshots (`src/data/upstream/*.json`) alongside bilingual docs during upstream releases (live npm and crates.io versions are fetched at runtime via `GET /api/versions`).

## Visual & Accessibility Discipline

- Keep UI chrome on Rubric (`@rubric`, `@base-ui/react`, `motion`) and pure neutral OKLCH tokens (`Light / Dark / System` theme switcher), reserving custom brand styling strictly for the `06B` Meridian Split mark.
- Zero OS-native `<select>` controls, zero purple/cyan/indigo glowing gradients, zero fake telemetry pulse dots, zero decorative uppercase pill eyebrows above every heading, zero fabricated metrics or testimonials, zero third-party tracking/cookies/analytics/external font CDNs, and zero dead links.
- CSS discipline: use `overflow-x: clip` (never `overflow-x: hidden` or `100vw`), avoid `transition: all` (animate `transform` and `opacity` only), and respect `prefers-reduced-motion`.

## Tooling, Lint & Ignore Rules

- Vite+ (`vp`) orchestrates formatting, linting, typechecking, building, and testing (`vite.config.ts`).
- Follow `@judexlabs/remand-lint/oxlint/all` and `vite-plus/prefer-vite-plus-imports`: `max-exports-per-module <= 6`, keep modules `< 500` lines, and use zero test doubles (`vi.fn`, `vi.spyOn`, `vi.mock` — use plain injected fakes).
- Import test helpers from `'vite-plus/test'`.
- Both `remand.toml` and `vite.config.ts` ignore `src/components/ui/**` and `components.json` so generated Base UI primitives and registry config stay untouched by lint/format ratchets, while `src/components/rubric/**` is linted strictly (`vite.config.ts` also ignores generated `dist/**`, `.tanstack/**`, `.wrangler/**`, `.worktrees/**`, `src/routeTree.gen.ts`, and `src/content/docs/**/*.mdx` for lint/fmt).

## Verification & Deployment

Prerequisites: Node.js `>=22.18.0` and `pnpm@12.30.1`.

```bash
pnpm build    # vp build && node scripts/build-static-endpoints.mjs && node scripts/build-pagefind.mjs
pnpm check    # vp check --deny-warnings (formatting, remand-lint, and type-aware TypeScript checks)
pnpm lint     # alias for vp check --deny-warnings
pnpm format   # vp fmt
pnpm test     # vp test (unit, contracts; run pnpm build first so contracts validate ./dist/client)
pnpm preview  # wrangler dev (local Workers Static Assets preview)
```

`.vite-hooks/pre-commit` runs `vp staged` (`vp check --fix` on staged `*.{ts,tsx,js,jsx,mjs,json}` files); enable hooks locally with `pnpm exec vp hooks enable`.

Do not run `git push` or `wrangler deploy` without explicit user confirmation.
