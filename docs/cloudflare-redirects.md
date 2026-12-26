# Cloudflare Redirects & Domain Consolidation Runbook

This runbook documents the production cutover that consolidates `www.judexlabs.com`, the retired `docs.judexlabs.com` host, and migrated product/docs paths onto their standalone subdomains (`inquest.judexlabs.com`, `remand.judexlabs.com`) and the organization portal (`https://judexlabs.com`) using Cloudflare Free-plan **Single Redirect Rules** (Layer 1) and origin **Cloudflare Workers Static Assets** `_redirects` (Layer 2).

The canonical source of truth for all rules in this document is [`src/lib/redirects.ts`](../src/lib/redirects.ts) (`EDGE_REDIRECT_RULES` and `SAME_HOST_REDIRECTS`).

---

## 1. Pre-Cutover DNS & Custom Domain Handoff

1. **Remove the retired `judexlabs-docs` custom domain first:**
   - In the Cloudflare dashboard under **Workers & Pages -> `judexlabs-docs` -> Settings -> Domains & Routes**, remove the `docs.judexlabs.com` custom domain binding before creating placeholder DNS records on the `judexlabs.com` zone.
2. **Confirm `www.judexlabs.com` has no active origin content:**
   - Before enabling Rule 1 (`www-to-apex`), verify that no DNS record, Workers route, or Pages custom domain serves active content on `www.judexlabs.com`.
3. **Verify apex and product subdomain bindings:**
   - Confirm `judexlabs-website` (`wrangler.jsonc`) owns `judexlabs.com`, `judexlabs-inquest` owns `inquest.judexlabs.com`, and `judexlabs-remand` owns `remand.judexlabs.com`.
4. **Create Proxied placeholder DNS records on the `judexlabs.com` zone:**
   - Add two **Proxied (orange-cloud)** `AAAA` records pointing to the discard-prefix placeholder `100::` so traffic hits Cloudflare Edge and triggers the Zone Single Redirect Rules:

| Type   | Name   | Content | Proxy Status | TTL  |
| :----- | :----- | :------ | :----------- | :--- |
| `AAAA` | `www`  | `100::` | Proxied      | Auto |
| `AAAA` | `docs` | `100::` | Proxied      | Auto |

---

## 2. Layer 1: Exact 9 Cloudflare Free-Plan Single Redirect Rules

Configure these **9 Single Redirect Rules** (leaving 1 slot free out of the 10-rule Free-plan quota) in the Cloudflare dashboard under **judexlabs.com -> Rules -> Redirect Rules -> Single Redirects** in the **exact order below**.

All 9 rules use Cloudflare Free-plan expressions (zero `regex_replace` or `matches`), HTTP status **`301` (Permanent Redirect)**, and **Preserve query string: `true`**.

### Rule 1 — `www-to-apex`

- **Description:** Redirect `www.judexlabs.com` to apex `judexlabs.com` preserving path
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "www.judexlabs.com"
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://judexlabs.com", http.request.uri.path)
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 2 — `docs-en-browser-extension-audit`

- **Description:** Redirect legacy `docs.judexlabs.com/browser-extension/workflows/inquest`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and http.request.uri.path eq "/browser-extension/workflows/inquest"
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  "https://inquest.judexlabs.com/docs/workflows/audit"
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 3 — `docs-zh-browser-extension-audit`

- **Description:** Redirect legacy `docs.judexlabs.com/zh-cn/browser-extension/workflows/inquest`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and http.request.uri.path eq "/zh-cn/browser-extension/workflows/inquest"
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  "https://inquest.judexlabs.com/zh-cn/docs/workflows/audit"
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 4 — `docs-en-browser-extension`

- **Description:** Redirect legacy `docs.judexlabs.com/browser-extension/*`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/browser-extension" or starts_with(http.request.uri.path, "/browser-extension/"))
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://inquest.judexlabs.com/docs", substring(http.request.uri.path, 18))
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 5 — `docs-zh-browser-extension`

- **Description:** Redirect legacy `docs.judexlabs.com/zh-cn/browser-extension/*`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/zh-cn/browser-extension" or starts_with(http.request.uri.path, "/zh-cn/browser-extension/"))
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://inquest.judexlabs.com/zh-cn/docs", substring(http.request.uri.path, 24))
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 6 — `docs-root-llms`

- **Description:** Redirect `docs.judexlabs.com/llms*.txt` to root `judexlabs.com/llms*.txt`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/llms.txt" or http.request.uri.path eq "/llms-full.txt")
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://judexlabs.com", http.request.uri.path)
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 7 — `docs-zh-root`

- **Description:** Redirect `docs.judexlabs.com/zh-cn` to `judexlabs.com/zh-cn/docs`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and (http.request.uri.path eq "/zh-cn" or http.request.uri.path eq "/zh-cn/")
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  "https://judexlabs.com/zh-cn/docs"
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 8 — `docs-zh-catchall`

- **Description:** Redirect `docs.judexlabs.com/zh-cn/*` to `judexlabs.com/zh-cn/docs/*`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com" and starts_with(http.request.uri.path, "/zh-cn/")
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://judexlabs.com/zh-cn/docs", substring(http.request.uri.path, 6))
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Rule 9 — `docs-en-catchall`

- **Description:** Redirect all remaining `docs.judexlabs.com/*` paths to `judexlabs.com/docs/*`
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "docs.judexlabs.com"
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://judexlabs.com/docs", http.request.uri.path)
  ```
- **Status code:** `301`
- **Preserve query string:** `true`

### Optional Single-Hop Root Optimization (Cloudflare Bulk Redirect)

Because Rule 9 (`docs-en-catchall`) concatenates `http.request.uri.path`, `https://docs.judexlabs.com/` initially resolves to `https://judexlabs.com/docs/`, and `judexlabs.com` strips the trailing slash in a second `301` hop to `https://judexlabs.com/docs`.

If you want `https://docs.judexlabs.com/` to redirect in a **single** `301` hop without consuming the remaining Single Redirect Rule slot, add an account-level **Bulk Redirect**:

- **Source URL:** `https://docs.judexlabs.com/`
- **Target URL:** `https://judexlabs.com/docs`
- **Status code:** `301`
- **Preserve query string:** `true`
- **Subpath matching:** `false`

---

## 3. Layer 2: Same-Host `public/_redirects` & Origin Normalization

All 26 migrated product/docs and legacy redirects are shipped in [`public/_redirects`](../public/_redirects) (copied into `dist/client/_redirects` and enforced by Cloudflare Workers Static Assets) and mirrored by `resolveRedirect` in [`src/server.ts`](../src/server.ts):

```text
/inquest https://inquest.judexlabs.com/ 301
/zh-cn/inquest https://inquest.judexlabs.com/zh-cn 301
/docs/inquest/llms-full.txt https://inquest.judexlabs.com/llms-full.txt 301
/inquest/llms-full.txt https://inquest.judexlabs.com/llms-full.txt 301
/docs/inquest https://inquest.judexlabs.com/docs 301
/docs/inquest/* https://inquest.judexlabs.com/docs/:splat 301
/zh-cn/docs/inquest https://inquest.judexlabs.com/zh-cn/docs 301
/zh-cn/docs/inquest/* https://inquest.judexlabs.com/zh-cn/docs/:splat 301
/remand https://remand.judexlabs.com/ 301
/zh-cn/remand https://remand.judexlabs.com/zh-cn 301
/docs/remand/llms-full.txt https://remand.judexlabs.com/llms-full.txt 301
/remand/llms-full.txt https://remand.judexlabs.com/llms-full.txt 301
/docs/remand https://remand.judexlabs.com/docs 301
/docs/remand/* https://remand.judexlabs.com/docs/:splat 301
/zh-cn/docs/remand https://remand.judexlabs.com/zh-cn/docs 301
/zh-cn/docs/remand/* https://remand.judexlabs.com/zh-cn/docs/:splat 301
/browser-extension/workflows/inquest https://inquest.judexlabs.com/docs/workflows/audit 301
/browser-extension https://inquest.judexlabs.com/docs 301
/browser-extension/* https://inquest.judexlabs.com/docs/:splat 301
/zh-cn/browser-extension/workflows/inquest https://inquest.judexlabs.com/zh-cn/docs/workflows/audit 301
/zh-cn/browser-extension https://inquest.judexlabs.com/zh-cn/docs 301
/zh-cn/browser-extension/* https://inquest.judexlabs.com/zh-cn/docs/:splat 301
/privacy/browser-extension /privacy/inquest 301
/zh-cn/privacy/browser-extension /zh-cn/privacy/inquest 301
/docs/zh-cn /zh-cn/docs 301
/docs/zh-cn/* /zh-cn/docs/:splat 301
```

> **Order note:** Exact routes (`/docs/inquest/llms-full.txt`, `/docs/remand/llms-full.txt`, `/browser-extension/workflows/inquest`, and `/zh-cn/browser-extension/workflows/inquest`) are intentionally listed before their `/*` splat rules so they match cleanly before wildcard expansion.

---

## 4. Post-Cutover `curl -I` Smoke Checks

Run these checks immediately after enabling the DNS records, Single Redirect Rules, and portal deployment:

```bash
# 1. www -> apex (preserves path & query string)
curl -I "https://www.judexlabs.com/inquest?tab=probe"
# Expect: HTTP/2 301, location: https://judexlabs.com/inquest?tab=probe (then 301 -> https://inquest.judexlabs.com/?tab=probe)

# 2. docs root -> /docs (1 hop with Bulk Redirect, or 2 hops /docs/ -> /docs without)
curl -I "https://docs.judexlabs.com/"
# Expect: HTTP/2 301, location: https://judexlabs.com/docs (or /docs/ then 301 -> /docs)

# 3. Legacy browser-extension workflow -> audit directly on inquest.judexlabs.com (1 hop)
curl -I "https://docs.judexlabs.com/browser-extension/workflows/inquest"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/docs/workflows/audit
curl -I "https://docs.judexlabs.com/zh-cn/browser-extension/workflows/inquest"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/zh-cn/docs/workflows/audit

# 4. Legacy browser-extension subtree -> inquest.judexlabs.com/docs/* (1 hop)
curl -I "https://docs.judexlabs.com/browser-extension"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/docs
curl -I "https://docs.judexlabs.com/zh-cn/browser-extension/quick-start"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/zh-cn/docs/quick-start

# 5. Root llms.txt endpoints
curl -I "https://docs.judexlabs.com/llms.txt"
# Expect: HTTP/2 301, location: https://judexlabs.com/llms.txt

# 6. Product & docs subdomain migrations on apex judexlabs.com
curl -I "https://judexlabs.com/inquest"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/
curl -I "https://judexlabs.com/docs/inquest/rules"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/docs/rules
curl -I "https://judexlabs.com/docs/inquest/llms-full.txt"
# Expect: HTTP/2 301, location: https://inquest.judexlabs.com/llms-full.txt
curl -I "https://judexlabs.com/remand"
# Expect: HTTP/2 301, location: https://remand.judexlabs.com/
curl -I "https://judexlabs.com/zh-cn/docs/remand/rules"
# Expect: HTTP/2 301, location: https://remand.judexlabs.com/zh-cn/docs/rules
curl -I "https://judexlabs.com/docs/remand/llms-full.txt"
# Expect: HTTP/2 301, location: https://remand.judexlabs.com/llms-full.txt

# 7. Same-host legacy redirects
curl -I "https://judexlabs.com/privacy/browser-extension"
# Expect: HTTP/2 301, location: https://judexlabs.com/privacy/inquest
curl -I "https://judexlabs.com/docs/zh-cn/inquest/rules"
# Expect: HTTP/2 301, location: https://judexlabs.com/zh-cn/docs/inquest/rules

# 8. Canonical apex response & deduplicated headers
curl -I "https://judexlabs.com/"
# Expect: HTTP/2 200, x-content-type-options: nosniff, referrer-policy: strict-origin-when-cross-origin, x-frame-options: DENY
curl -I "https://judexlabs.com/ecosystem.json"
# Expect: HTTP/2 200, access-control-allow-origin: *, single x-content-type-options: nosniff, single referrer-policy: strict-origin-when-cross-origin
```

After removing the `docs.judexlabs.com` custom domain binding and verifying the `301` checks above, delete the legacy `judexlabs-docs` Worker so no retired deployment remains active.

---

## 5. Alias Domain: `judexlabs.dev` Temporary Redirect (302)

`judexlabs.dev` is configured as a temporary `302` redirect to `https://judexlabs.com` so the domain remains reserved for future developer services or API endpoints without locking visitors and caches into a permanent `301`.

### DNS Records (`judexlabs.dev` zone)

| Type   | Name     | Content                                             | Proxy Status | TTL  |
| :----- | :------- | :-------------------------------------------------- | :----------- | :--- |
| `AAAA` | `@`      | `100::`                                             | Proxied      | Auto |
| `AAAA` | `www`    | `100::`                                             | Proxied      | Auto |
| `TXT`  | `@`      | `"v=spf1 -all"`                                     | DNS only     | Auto |
| `TXT`  | `_dmarc` | `"v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s;"` | DNS only     | Auto |

- Enable **SSL/TLS -> Edge Certificates -> Always Use HTTPS: `on`**.
- The defensive `SPF` and `DMARC` records reject spoofed mail sent from `@judexlabs.dev`.

### Single Redirect Rule (`judexlabs-dev-to-com`)

Configure under **judexlabs.dev -> Rules -> Redirect Rules -> Single Redirects**:

- **Description:** Temporarily redirect `judexlabs.dev` and `www.judexlabs.dev` to `judexlabs.com` preserving path and query
- **When incoming requests match (Custom filter expression):**
  ```text
  http.host eq "judexlabs.dev" or http.host eq "www.judexlabs.dev"
  ```
- **Target URL (`Dynamic` expression):**
  ```text
  concat("https://judexlabs.com", http.request.uri.path)
  ```
- **Status code:** `302`
- **Preserve query string:** `true`

### Smoke Checks

```bash
curl -I "https://judexlabs.dev/"
# Expect: HTTP/2 302, location: https://judexlabs.com/

curl -I "https://judexlabs.dev/remand?ref=dev"
# Expect: HTTP/2 302, location: https://judexlabs.com/remand?ref=dev

curl -I "https://www.judexlabs.dev/docs/inquest"
# Expect: HTTP/2 302, location: https://judexlabs.com/docs/inquest
```
