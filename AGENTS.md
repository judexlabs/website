# AGENTS.md — Judex Labs Website

## Visibility & Dual Licensing

`judexlabs/website` is a **PUBLIC, dual-licensed** repository powering the organization portal at `https://judexlabs.com` (including localized `/zh-cn/*` routes, the `/docs` directory, privacy disclosures, `/ecosystem.json`, and `/api/versions`). Every tracked file, comment, test fixture, and commit message is publicly visible.

- **Documentation prose & site copy:** Creative Commons Attribution 4.0 International (`CC BY 4.0`, see `LICENSE`).
- **Source code, React / Rubric components, build scripts, & config examples:** MIT License (`MIT`, see `LICENSE-MIT`).
- **Trademarks & brand assets:** **All Rights Reserved** (see `NOTICE`). "Judex", "Judex Labs", "Inquest", "Remand", "Docket", the `06B` Meridian Split mark, favicons (`public/favicon.svg`, `public/icon-512.png`, `public/apple-touch-icon.png`), and OpenGraph images (`public/og-image.png`) are excluded from `CC BY 4.0` and `MIT`.
- **Self-hosted variable fonts:** `Inter` and `JetBrains Mono` via `@fontsource-variable/*` under `SIL OFL-1.1`.

## Stack & Architecture

- **Framework & routing:** TanStack Start + TanStack Router + React 19 with full static prerendering (`ALL_PRERENDER_ROUTES`: **11 HTML files** — 5 English canonical routes `/`, `/docs`, `/privacy`, `/privacy/inquest`, `/privacy/docket`, 5 Simplified Chinese mirrors under `/zh-cn/*`, and flat `/404.html`). Product documentation lives on standalone subdomains (`remand.judexlabs.com`, `inquest.judexlabs.com`, `miter.judexlabs.com`, `rubric.judexlabs.com`, `docket.judexlabs.com`, `rostra.judexlabs.com`); there is no local MDX or Pagefind bundle in this repository.
- **UI & styling:** Tailwind CSS v4 + Rubric (`@base-ui/react` primitives, `motion`, pure neutral OKLCH tokens in `src/styles/global.css`, `lucide-react` icons, and zero Paper/Vermilion overrides on UI chrome).
- **Static endpoints:** `scripts/build-static-endpoints.mjs` emits `/llms.txt` (org directory across all 7 products), compact `/llms-full.txt` (mission, pillars, 7-product overview, website privacy summary, and Inquest Chrome Web Store disclosure summary from `src/data/inquest-legal.json`), `/sitemap.xml` (10 slashless canonical URLs with `hreflang`), and `/ecosystem.json` (canonical 7-product catalog including `miter` live at `https://miter.judexlabs.com` and `rostra` live at `https://rostra.judexlabs.com`).
- **Edge & hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc` with `html_handling: "drop-trailing-slash"`, `not_found_handling: "404-page"`, and `run_worker_first: ["/api/*"]`), `src/server.ts` (security headers, `resolveRedirect`, and edge-cached `GET /api/versions` returning live-only `remand.cli`, `remand.lint`, and `inquest.mcp` versions with static fallbacks), deduplicated `public/_headers`, zero `public/_redirects` rules (unmatched paths serve `/404.html`), and 1 Cloudflare Edge Free-plan Single Redirect Rule (`www-to-apex`) documented in `docs/cloudflare-redirects.md`.

## Strict Self-Containment & Public Hygiene

- Keep this repository completely self-contained: never add relative workspace `file:` dependencies, sibling workspace overrides, or build-time reads from sibling repositories.
- Never import or reference private repository internals, unpublished private packages, internal audit heuristics, scoring algorithms, theme-normalization internals, secrets, pairing tokens, `.env*` files (except `.env.example` if present), or local absolute filesystem paths.
- Brand assets in `public/` are one-time copied/derived static files.
- Always run `git status` and `git diff` before committing or pushing to verify no secrets, private references, or machine paths are staged.

## Legal & Store-Listing Parity

- Keep `/privacy/inquest` and `src/data/privacy-extension.ts` (sourced from minimal `src/data/inquest-legal.json`) strictly aligned with the Chrome Web Store listing: `effectiveDate`, 7-row data disclosure table, 8-row ordered permissions table, and 3 Chrome Data Use certifications. Do not render volatile extension version numbers on the legal page.
- Keep `/zh-cn/privacy/inquest` (`src/data/privacy-extension-zh.ts`) locked by `sourceSha256` (`hashLegalSource` / `verifyChineseLegalParity`) against the English legal source and retain the controlling-English notice.
- Keep `/zh-cn/privacy/docket` (`src/data/privacy-docket-zh.ts`) locked by `sourceSha256` (`hashLegalSource` / `verifyDocketChineseParity`) against `src/data/privacy-docket.ts` and retain the controlling-English notice.
- Operator is **Judex Labs** (independent developer project; do not invent corporate registrations).
- Contact emails: `privacy@judexlabs.com`, `support@judexlabs.com`, `social@judexlabs.com`.
- Support email retention: max 3 months after resolution (or deleted earlier on request). Global user-rights response: within 30 days.
- Do not fabricate launch availability: live npm and crates.io versions (`remand.cli`, `remand.lint`, `inquest.mcp`) are fetched at runtime via `GET /api/versions`, and product `live`/`dev` status lives in `src/lib/ecosystem/catalog.ts`.

## Visual & Accessibility Discipline

- Keep UI chrome on Rubric (`@base-ui/react`, `motion`) and pure neutral OKLCH tokens (`Light / Dark / System` theme switcher), reserving custom brand styling strictly for the `06B` Meridian Split mark.
- Zero OS-native `<select>` controls, zero purple/cyan/indigo glowing gradients, zero fake telemetry pulse dots, zero decorative uppercase pill eyebrows above every heading, zero fabricated metrics or testimonials, zero third-party tracking/cookies/analytics/external font CDNs, and zero dead links.
- CSS discipline: use `overflow-x: clip` (never `overflow-x: hidden` or `100vw`), avoid `transition: all` (animate `transform` and `opacity` only), and respect `prefers-reduced-motion`.

## Tooling, Lint & Ignore Rules

- Vite+ (`vp`) orchestrates formatting, linting, typechecking, building, and testing (`vite.config.ts`).
- Follow `@judexlabs/remand-lint/oxlint/all` and `vite-plus/prefer-vite-plus-imports`: `max-exports-per-module <= 6`, keep modules `< 500` lines, and use zero test doubles (`vi.fn`, `vi.spyOn`, `vi.mock` — use plain injected fakes).
- Import test helpers from `'vite-plus/test'`.
- Both `remand.toml` and `vite.config.ts` ignore `src/components/ui/**` and `components.json` so generated Base UI primitives and registry config stay untouched by lint/format ratchets, while `src/components/rubric/**` is linted strictly (`vite.config.ts` also ignores generated `dist/**`, `.tanstack/**`, `.wrangler/**`, `.worktrees/**`, and `src/routeTree.gen.ts` for lint/fmt).

## Verification & Deployment

Prerequisites: Node.js `>=22.18.0` and `pnpm@12.30.1`.

```bash
pnpm build    # vp build && node scripts/build-static-endpoints.mjs
pnpm check    # vp check --deny-warnings (formatting, remand-lint, and type-aware TypeScript checks)
pnpm lint     # alias for vp check --deny-warnings
pnpm format   # vp fmt
pnpm test     # vp test (unit, contracts; run pnpm build first so contracts validate ./dist/client)
pnpm preview  # wrangler dev (local Workers Static Assets preview)
```

`.vite-hooks/pre-commit` runs `vp staged` (`vp check --fix` on staged `*.{ts,tsx,js,jsx,mjs,json}` files); enable hooks locally with `pnpm exec vp hooks enable`.

Do not run `git push` or `wrangler deploy` without explicit user confirmation.
