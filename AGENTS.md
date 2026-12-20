# AGENTS.md — Judex Labs Website

## Visibility & Scope

`judexlabs/website` is a **PRIVATE** repository powering `https://judexlabs.com` using Astro 7 static prerendering, `@hamur/ui-web`, React 19 + `@hamur/ui-react` islands, Tailwind CSS v4, and Cloudflare Workers Static Assets.

## Strict Self-Containment

- Keep this repository completely self-contained: never add `file:../` dependencies, relative workspace imports, or build-time reads from sibling repositories.
- Never import or reference `@judexlabs/core`, internal audit heuristics, scoring algorithms, `normalizeThemePatch`, unpublished private packages, secrets, or local absolute filesystem paths.
- Brand assets in `public/` are one-time copied/derived static files.

## Legal & Store-Listing Parity

- Keep `/privacy/browser-extension` and `src/data/privacy-extension.ts` strictly aligned with the browser extension store listing (`CHROMEWEBSTORE.md`): 4-row data disclosure table, 8-row permissions table, and 3 Chrome Data Use certifications.
- Operator is **Judex Labs** (independent developer project; do not invent corporate registrations).
- Contact emails: `privacy@judexlabs.com`, `support@judexlabs.com`, `social@judexlabs.com`.
- Support email retention: max 3 months after resolution (or deleted earlier on request). Global user-rights response: within 30 days.
- Do not fabricate launch availability: mark stores as `review-pending` with `url: null` until live, and mark `@judexlabs/browser-extension-mcp` as `unpublished` with the `INSTALL.md` local checkout fallback until published on npm.

## Anti-Slop & Visual Discipline

- Visual tokens align with `docs.judexlabs.com`: Paper Light (`#faf9f6`) + Obsidian Dark (`#0f1013`) dual theme defaulting to `System` (`Light / Dark / System` via `@hamur/ui-web/menu`), `85%` neutral surfaces + `15%` vermilion accent (`06B` Meridian Split mark).
- Zero native `<select>` controls, and never place `text-ink-subtle` on `bg-surface-elevated` (use `text-ink-muted` there to preserve WCAG AA contrast).
- Zero `shadcn` / `components.json`, zero purple/cyan/indigo glowing gradients, zero `animate-pulse` fake telemetry dots, zero decorative uppercase pill eyebrows above every heading, zero fabricated metrics or testimonials, zero third-party tracking/cookies/analytics/external font CDNs, and zero dead links (`href="#"` or `javascript:void(0)`).
- CSS discipline: use `overflow-x: clip` (never `overflow-x: hidden` or `100vw`), avoid `transition: all` (animate `transform` and `opacity` only), and opt into spatial motion with `@media (prefers-reduced-motion: no-preference)`.

## Code & Test Rules

- Follow `@interfere/landmines` rules: `max-file-lines <= 500`, `max-exports-per-module <= 6`, and no test doubles (`vi.fn`, `vi.spyOn`, `vi.mock` — use plain injected fakes).
- Import test helpers from `'vite-plus/test'`.
- Keep `.astro` routes clean; `astro check` typechecks `.astro` files while `vp check --deny-warnings` checks `.ts`, `.tsx`, and `.mjs`.
- Legal and `404` routes must ship zero React islands (`<astro-island>`), loading only the lightweight theme-switcher script shared with the site header.

## Verification & Deployment

Prerequisites: Node.js `>=22.18.0` and `pnpm`.

```bash
pnpm check    # astro check && vp check --deny-warnings
pnpm test     # vp test
pnpm build    # astro build (outputs ./dist)
pnpm preview  # wrangler dev (local Workers Static Assets preview)
```

Do not run `git push` or `wrangler deploy` without explicit user confirmation.
