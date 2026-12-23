export interface DataDisclosureRow {
  readonly featureMode: string;
  readonly dataProcessed: string;
  readonly transmittedOffDevice: string;
  readonly destination: string;
}

export interface PermissionRow {
  readonly permission: string;
  readonly type: 'permissions' | 'host_permissions';
  readonly justification: string;
}

export const EXTENSION_DATA_DISCLOSURES: readonly DataDisclosureRow[] = [
  {
    featureMode: 'Core Audit, Element Probe, Theme Sandbox',
    dataProcessed: 'DOM layout, computed styles, colors, contrast, text snippets',
    transmittedOffDevice: 'No (processed locally in browser)',
    destination: 'None',
  },
  {
    featureMode: 'Preferences & Settings',
    dataProcessed: 'Locale, theme, toolbar rules, pinned origins, API key/endpoint',
    transmittedOffDevice: 'No (stored in local browser storage)',
    destination: 'None',
  },
  {
    featureMode: 'Optional Local Agent Bridge',
    dataProcessed: 'Audit verdict, pinned probe snapshot, requested viewport screenshot',
    transmittedOffDevice: 'No (loopback only)',
    destination: "ws://127.0.0.1:<port> on user's machine",
  },
  {
    featureMode: 'Optional BYOK AI Critique',
    dataProcessed:
      'Structured page summary (websiteContent) and optional visible-tab JPEG screenshot',
    transmittedOffDevice: 'Yes — only when explicitly configured and triggered by user',
    destination: 'User-configured OpenAI-compatible API endpoint',
  },
  {
    featureMode: 'On-Demand SEO/GEO Network Probe',
    dataProcessed:
      "Same-origin raw HTML, /robots.txt, sitemap, /llms.txt, and /llms-full.txt fetched anonymously (credentials: 'omit', cache: 'no-store')",
    transmittedOffDevice: 'Yes — user browser ↔ active site only (zero Judex Labs reporting)',
    destination: "Active page's own origin",
  },
  {
    featureMode: 'Optional BYOK AI SEO/GEO Suggestions',
    dataProcessed:
      'Text-only structured SEO/GEO findings and snippet context (websiteContent; no screenshot)',
    transmittedOffDevice: 'Yes — only when explicitly configured and triggered by user',
    destination: 'User-configured OpenAI-compatible API endpoint',
  },
  {
    featureMode: 'Optional Judex Labs Account & Pro License',
    dataProcessed:
      'OAuth account identifier, email, subscription/license/trial status, and signed entitlement ticket (zero webpage DOM, screenshots, SEO probes, or BYOK keys)',
    transmittedOffDevice: 'Yes — only when user signs in to start a trial or activate Pro',
    destination: 'https://id.judexlabs.com (Judex Labs)',
  },
];

export const EXTENSION_PERMISSIONS: readonly PermissionRow[] = [
  {
    permission: 'sidePanel',
    type: 'permissions',
    justification:
      'Hosts the persistent Inquest Side Panel workspace alongside the active webpage so users can inspect audit findings, element details, and theme previews without closing the panel.',
  },
  {
    permission: 'tabs',
    type: 'permissions',
    justification:
      "Reads the active tab's URL and title to determine whether the page is inspectable (skipping restricted browser/store URLs), updates panel context when switching tabs, captures the visible tab screenshot only when explicitly requested for optional AI critique or a paired local Agent, and handles optional account sign-in handoff on id.judexlabs.com and checkout completion detection.",
  },
  {
    permission: 'activeTab',
    type: 'permissions',
    justification:
      'Grants user-gesture access to the currently active tab when the user clicks the extension icon, runs an audit, or toggles Element Probe with the keyboard shortcut.',
  },
  {
    permission: 'scripting',
    type: 'permissions',
    justification:
      'Injects the on-page inspection overlay, Element Probe UI, and theme preview styles on demand when the user audits or probes a webpage, and detects page framework metadata in the page context without requiring permanent script injection on every page load.',
  },
  {
    permission: 'storage',
    type: 'permissions',
    justification:
      'Saves user preferences locally (language, appearance theme, floating toolbar mode, pinned origins, optional BYOK AI configuration, and optional local Agent bridge settings), as well as optional OAuth session tokens, cached JWKS public keys, and the signed entitlement ticket.',
  },
  {
    permission: 'alarms',
    type: 'permissions',
    justification:
      'Schedules lightweight periodic keepalive checks when the user enables the optional local loopback Agent bridge so the connection recovers reliably when the browser wakes up, and runs periodic background entitlement refreshes while signed in.',
  },
  {
    permission: 'http://*/*',
    type: 'host_permissions',
    justification:
      'Allows developers to audit, probe, highlight, and preview theme adjustments on local HTTP development servers (such as http://localhost and http://127.0.0.1) and staging HTTP websites from the persistent Side Panel.',
  },
  {
    permission: 'https://*/*',
    type: 'host_permissions',
    justification:
      'Allows developers to audit, probe, highlight, and preview theme adjustments on any HTTPS website they open directly from the persistent Side Panel, and to send optional BYOK AI critique requests to the HTTPS endpoint configured by the user.',
  },
];

export const CHROME_DATA_USE_CERTIFICATIONS: readonly string[] = [
  'Data is NOT sold to third parties',
  "Data is NOT used for purposes unrelated to the extension's core functionality",
  'Data is NOT used for creditworthiness or lending purposes',
];
