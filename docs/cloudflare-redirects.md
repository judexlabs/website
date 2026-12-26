# Cloudflare Redirects Runbook

This runbook documents the minimal redirect setup for `judexlabs.com` (1 Cloudflare Free-plan **Single Redirect Rule**, zero `public/_redirects` entries) and the temporary `302` alias redirect for `judexlabs.dev`.

The canonical source of truth for Layer 1 is [`src/lib/redirects.ts`](../src/lib/redirects.ts) (`EDGE_REDIRECT_RULES`).

---

## 1. DNS Placeholder & Domain Ownership

1. **Verify apex and product subdomain bindings:**
   - Confirm `judexlabs-website` (`wrangler.jsonc`) owns `judexlabs.com`, `judexlabs-inquest` owns `inquest.judexlabs.com`, `judexlabs-remand` owns `remand.judexlabs.com`, `judexlabs-miter` owns `miter.judexlabs.com`, and `judexlabs-rostra` owns `rostra.judexlabs.com`.
2. **Maintain the `www` Proxied placeholder DNS record on the `judexlabs.com` zone:**
   - Keep a single **Proxied (orange-cloud)** `AAAA` record pointing to the discard-prefix placeholder `100::` so `www.judexlabs.com` traffic hits Cloudflare Edge and triggers Rule 1:

| Type   | Name  | Content | Proxy Status | TTL  |
| :----- | :---- | :------ | :----------- | :--- |
| `AAAA` | `www` | `100::` | Proxied      | Auto |

---

## 2. Layer 1: Single Cloudflare Free-Plan Redirect Rule (1 of 10 Slots)

Configure this **1 Single Redirect Rule** in the Cloudflare dashboard under **judexlabs.com -> Rules -> Redirect Rules -> Single Redirects**.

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

---

## 3. Layer 2: Zero `public/_redirects` & Origin Normalization

Legacy same-host path redirects were removed; `public/_redirects` is intentionally absent (`0` rules).

- Trailing slashes on apex URLs are stripped by `wrangler.jsonc` (`"html_handling": "drop-trailing-slash"`) and `resolveRedirect` in [`src/server.ts`](../src/server.ts).
- Unmatched legacy paths fall through to `/404.html`, which links directly to `remand.judexlabs.com` and `inquest.judexlabs.com`.

---

## 4. `curl -I` Smoke Checks

```bash
# 1. www -> apex (preserves path & query string)
curl -I "https://www.judexlabs.com/docs?tab=1"
# Expect: HTTP/2 301, location: https://judexlabs.com/docs?tab=1

# 2. Canonical apex response & security headers
curl -I "https://judexlabs.com/"
# Expect: HTTP/2 200, x-content-type-options: nosniff, referrer-policy: strict-origin-when-cross-origin, x-frame-options: DENY

# 3. Static ecosystem catalog & deduplicated headers
curl -I "https://judexlabs.com/ecosystem.json"
# Expect: HTTP/2 200, access-control-allow-origin: *, single x-content-type-options: nosniff, single referrer-policy: strict-origin-when-cross-origin
```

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

curl -I "https://judexlabs.dev/docs?ref=dev"
# Expect: HTTP/2 302, location: https://judexlabs.com/docs?ref=dev

curl -I "https://www.judexlabs.dev/privacy"
# Expect: HTTP/2 302, location: https://judexlabs.com/privacy
```
