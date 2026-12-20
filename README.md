# Judex Labs Website (`judexlabs.com`)

Static marketing portal and browser-extension privacy site for **Judex Labs**, built with Astro 7, Paper/Obsidian dual theme, `@hamur/ui-web`, React 19 + `@hamur/ui-react`, Tailwind CSS v4, and Cloudflare Workers Static Assets.

## Prerequisites

- Node.js `>=22.18.0`
- `pnpm` (`12.30.1`)

## Local Development

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm test     # Run unit and contract tests (vite-plus / jsdom)
pnpm check    # Run astro check and vp check --deny-warnings
pnpm format   # Format TypeScript, JS, JSON, and Markdown files
pnpm build    # Build static site into ./dist
pnpm preview  # Serve ./dist locally with wrangler dev
```

## Deployment

Production assets are served via Cloudflare Workers Static Assets (`wrangler.jsonc`). Only deploy after running `pnpm build && pnpm test && pnpm check`:

```bash
pnpm deploy
```
