export interface DocketDataRow {
  readonly dataCategory: string;
  readonly whatIsProcessed: string;
  readonly purpose: string;
  readonly retention: string;
}

export interface DocketPrivacySection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly items?: readonly string[];
  readonly includeDataTable?: boolean;
}

export interface DocketPrivacyBundle {
  readonly dataRows: readonly DocketDataRow[];
  readonly sections: readonly DocketPrivacySection[];
}

export const DOCKET_PRIVACY_EFFECTIVE_DATE = '2026-12-26';

export const DOCKET_PRIVACY_EN: DocketPrivacyBundle = {
  dataRows: [
    {
      dataCategory: 'Account & Identity',
      whatIsProcessed:
        'Name, email address, email verification flag, profile image, handle, role, suspension flag, and reputation score received from OAuth sign-in (GitHub, Google, Discord, Hugging Face) or optional configured OIDC SSO (openid, profile, email scopes).',
      purpose:
        'Create and maintain your account, attribute public contributions, calculate reputation, and enforce moderation.',
      retention: 'Retained until account deletion upon request.',
    },
    {
      dataCategory: 'OAuth Tokens',
      whatIsProcessed:
        'Provider access_token, refresh_token, id_token, granted scopes, and token expiry timestamps stored in the account table.',
      purpose: 'Maintain linked third-party sign-in connections and account linking.',
      retention: 'Retained until you unlink the provider or request account deletion.',
    },
    {
      dataCategory: 'Sessions & Request Metadata',
      whatIsProcessed:
        'Session token, creation/update/expiry timestamps, IP address (from the cf-connecting-ip header), and User-Agent string stored in the session table.',
      purpose: 'Authenticate signed-in sessions and protect against abuse.',
      retention: 'Default Better Auth session expiry is 7 days; cleared on sign-out or deletion.',
    },
    {
      dataCategory: 'API Keys',
      whatIsProcessed:
        'Key prefix/start characters, hashed key value (hashed before storage by default), label, scopes (cases:read, cases:write, mcp:read, mcp:write), optional metadata, request count, last request timestamp, and optional expiry.',
      purpose:
        'Authenticate CLI (@judexlabs/docket) and MCP (@judexlabs/docket-mcp or remote /api/mcp) requests.',
      retention: 'Retained until you revoke or delete the key, or upon account deletion.',
    },
    {
      dataCategory: 'Public Contributions',
      whatIsProcessed:
        'Cases, exhibits (https:// URLs, concise excerpts, SHA-256 fingerprints, HTTP status and verification metadata), challenges, comments, precedents, votes, AI evaluations, reputation events, and your public profile at /u/<handle>.',
      purpose:
        'Operate the open evidence docket, public Kill Log, Atom feed (/feed.xml), similarity search, and CC BY-SA 4.0 exports (export.json / export.md).',
      retention:
        'Publicly displayed; contributions published under CC BY-SA 4.0 may remain in de-identified form after account deletion.',
    },
    {
      dataCategory: 'Exhibit Fetches & Snapshots',
      whatIsProcessed:
        'Server-side HTTP fetches (with optional Cloudflare Browser Rendering fallback) of user-submitted https:// URLs, extracted text previews, SHA-256 hashes, optional snapshot objects in Cloudflare R2 (docket-exhibits), and URL cache entries.',
      purpose: 'Verify exhibit reachability and check submitted excerpts against source pages.',
      retention:
        'URL cache entries expire after 24 hours and are purged daily. Exhibit metadata and any R2 snapshots remain while the exhibit exists.',
    },
    {
      dataCategory: 'AI Evaluations & BYOK Keys',
      whatIsProcessed:
        'When AI evaluation, draft critique, or panel review runs, sanitized case fields (title, one-liner, target persona, category, body text, up to 12 exhibits, up to 12 challenges, and optional prompt) are sent to the configured AI model provider. Optional BYOK keys are stored only in browser memory or sessionStorage (docket-byok-api-key, docket-byok-provider, docket-byok-model) and sent per request via x-ai-api-key, x-ai-provider, and x-ai-model headers.',
      purpose: 'Generate structured evaluations, draft critiques, and multi-seat panel reviews.',
      retention:
        'BYOK keys are never stored in the database and are redacted from fallback warning logs. Generated evaluations are saved with the case.',
    },
    {
      dataCategory: 'Rate Limits & Budgets',
      whatIsProcessed:
        'Per-user rate-limit buckets (rate_limit_buckets), daily resource budgets for AI/workflow/browser runs (daily_budgets), and auth rate-limit counters (rate_limit).',
      purpose: 'Enforce fair usage, daily spend guardrails, and abuse prevention.',
      retention:
        'Daily maintenance deletes rate_limit_buckets older than 7 days and daily_budgets older than 90 days; auth rate-limit counters rotate under Better Auth rules.',
    },
    {
      dataCategory: 'Browser Preferences & Runtime Logs',
      whatIsProcessed:
        'Theme preference (docket-theme) stored in localStorage, plus transient Cloudflare edge network metadata and Workers Observability logs and traces.',
      purpose:
        'Persist your Light/Dark/System theme locally and diagnose reliability or security incidents.',
      retention:
        'localStorage persists in your browser until cleared. Workers Observability log retention is governed by Cloudflare account settings and Cloudflare privacy terms.',
    },
  ],
  sections: [
    {
      id: 'scope',
      heading: '1. Scope',
      paragraphs: [
        'This privacy policy applies to Docket at docket.judexlabs.com, including its web application, API routes (/api/auth/*, /api/rpc/*, /api/ai/*, /api/og/*), case export endpoints, Atom feed, remote MCP endpoint (POST https://docket.judexlabs.com/api/mcp), and the @judexlabs/docket CLI and @judexlabs/docket-mcp clients when they communicate with Docket.',
        'For judexlabs.com and general Judex Labs correspondence, see the Judex Labs Privacy Policy. For the Inquest Chrome extension, see the Inquest Browser Extension Privacy Policy.',
      ],
    },
    {
      id: 'operator',
      heading: '2. Who We Are',
      paragraphs: [
        'Docket is operated by Judex Labs, an independent developer project. Judex Labs does not claim to be a registered corporate entity.',
        'Privacy inquiries and data-rights requests may be sent to privacy@judexlabs.com. General product support requests may be sent to support@judexlabs.com.',
      ],
    },
    {
      id: 'data-collected',
      heading: '3. Data We Collect',
      paragraphs: [
        'Docket collects only the data needed to run accounts, verify submitted evidence, generate optional AI evaluations, protect daily usage budgets, and operate the public evidence archive.',
      ],
      includeDataTable: true,
    },
    {
      id: 'how-we-use',
      heading: '4. How We Use Data',
      paragraphs: ['We use the data listed above solely to:'],
      items: [
        'Authenticate users, link third-party sign-in providers, and validate CLI or MCP API keys.',
        'Publish and index cases, exhibits, challenges, precedents, evaluations, votes, and reputation scores.',
        'Fetch user-submitted https:// URLs to verify reachability, compute SHA-256 fingerprints, and check excerpt grounding.',
        'Run optional single-seat AI evaluations, draft critiques, and multi-seat panel reviews.',
        'Enforce rate limits, daily AI/browser/workflow budgets, moderation actions, and service security.',
      ],
    },
    {
      id: 'public-contributions',
      heading: '5. Public Contributions & CC BY-SA 4.0',
      paragraphs: [
        'Docket is a public evidence archive. Cases, exhibits, challenges, comments, precedents, evaluations, votes, reputation scores, and profile pages at /u/<handle> are publicly readable and may appear in search results, /feed.xml, /sitemap.xml, MCP responses, and /cases/<slug>/export.json or export.md.',
        'Do not post private personal data, credentials, or confidential information in public case records. Original community-authored case content and archive exports are licensed under CC BY-SA 4.0; third-party exhibit excerpts remain owned by their respective authors.',
      ],
    },
    {
      id: 'processors',
      heading: '6. Third-Party Processors & External Providers',
      paragraphs: [
        'Docket relies on the following external infrastructure and providers when relevant features are used:',
      ],
      items: [
        'Cloudflare (Workers, D1 database, R2 object storage for docket-exhibits, Browser Rendering, and Workers Observability): hosts the application, stores records and snapshots, renders JavaScript-heavy exhibit URLs when needed, and collects edge/runtime logs and traces.',
        'Sign-in providers (GitHub, Google, Discord, Hugging Face, and any configured OIDC SSO provider): supply basic profile and email identity data when you choose to sign in or link an account.',
        'Platform-configured AI model providers: third-party AI model providers configured by Judex Labs receive sanitized case inputs when platform-backed evaluations or draft critiques run.',
        'User-selected BYOK AI providers (OpenAI, Anthropic, Google, or OpenRouter): receive sanitized case inputs and your request-scoped API key directly forwarded from the request headers when you use Bring Your Own Key.',
        'External websites referenced in exhibits: when an exhibit URL is submitted, Docket fetches that public https:// page to verify reachability and excerpt matching.',
      ],
    },
    {
      id: 'retention',
      heading: '7. Retention & Daily Maintenance',
      paragraphs: ['An automated daily maintenance job removes expired operational records:'],
      items: [
        'Exhibit URL cache (exhibit_url_cache): expires after 24 hours and is deleted when expired.',
        'Per-user rate-limit buckets (rate_limit_buckets): deleted after 7 days.',
        'Daily resource budgets (daily_budgets): deleted after 90 days.',
        'Sessions: expire after 7 days by default under Better Auth unless signed out or revoked earlier.',
        'Support and privacy emails: retained only while needed to resolve the request and for at most 3 months after resolution (or deleted earlier on request).',
        'Workers Observability logs and traces: retained according to Cloudflare account configuration and Cloudflare privacy terms.',
      ],
    },
    {
      id: 'no-sale',
      heading: '8. No Sale, No Ads, No Third-Party Tracking',
      paragraphs: [
        'Docket does not sell personal data, run advertising networks, embed third-party analytics or tracking pixels, or set cross-site tracking cookies. Self-hosted Inter and JetBrains Mono fonts are served directly by Docket so page loads do not send requests to external font CDNs.',
        'Only functional session cookies (for signed-in authentication) and local theme preference storage (docket-theme) are used during normal browsing; optional BYOK keys are stored in sessionStorage only if you choose to remember them for the current tab.',
      ],
    },
    {
      id: 'rights-deletion',
      heading: '9. Your Rights & Account Deletion',
      paragraphs: [
        'Consistent with applicable global privacy principles (including access, correction, and deletion rights under GDPR, UK GDPR, and CCPA), you may submit requests to privacy@judexlabs.com. We respond within 30 days.',
        'Docket does not currently offer self-serve account deletion in the web interface. When you request deletion by email, we delete your account and associated personal data (profile, email, linked OAuth tokens, sessions, and API keys). Contributions already published under CC BY-SA 4.0 may remain in de-identified form to preserve archive integrity.',
      ],
    },
    {
      id: 'security',
      heading: '10. Security Safeguards',
      paragraphs: [
        'Docket applies technical safeguards proportionate to its open-source architecture: API keys are hashed before database storage by default; BYOK keys are held only in browser memory or tab-scoped sessionStorage, are never persisted to the database, and are redacted from fallback warning logs; exhibit URL fetches apply HTTPS and SSRF guards with bounded redirects; and MCP responses wrap external case fields in Spotlighting delimiters marked untrusted_external_data.',
        'No online service can guarantee absolute security. If you suspect unauthorized use of your account or API key, revoke affected keys at /settings/keys and contact support@judexlabs.com.',
      ],
    },
    {
      id: 'changes',
      heading: '11. Changes to This Policy',
      paragraphs: [
        'When Docket data practices change, the updated policy and a revised Effective Date will be published directly at https://judexlabs.com/privacy/docket.',
      ],
    },
    {
      id: 'contact',
      heading: '12. Contact',
      paragraphs: [
        'Privacy and deletion requests: privacy@judexlabs.com.',
        'General support and security notices: support@judexlabs.com or GitHub Issues at https://github.com/judexlabs/docket/issues.',
      ],
    },
  ],
};
