export interface HarnessInstallTab {
  readonly id: 'antigravity' | 'claude-code' | 'codex' | 'dsh' | 'other';
  readonly label: string;
  readonly command: string;
  readonly note?: string;
  readonly secondaryLabel?: string;
  readonly secondaryCommand?: string;
  readonly configLabel?: string;
  readonly configSnippet?: string;
}

export const UNIVERSAL_INSTALL_PROMPT =
  'Fetch https://raw.githubusercontent.com/judexlabs/browser-extension-mcp/release/INSTALL.md and follow it to install the Judex MCP server (@judexlabs/browser-extension-mcp) and skill for my current agent harness.';

export const HARNESS_INSTALL_TABS: readonly HarnessInstallTab[] = [
  {
    id: 'antigravity',
    label: 'Antigravity',
    command:
      'agy plugin install https://github.com/judexlabs/browser-extension-mcp/tree/release/plugins/judex',
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    command: '/plugin marketplace add judexlabs/browser-extension-mcp\n/plugin install judex@judex',
    note: 'Run inside Claude Code.',
  },
  {
    id: 'codex',
    label: 'Codex',
    command:
      'codex plugin marketplace add judexlabs/browser-extension-mcp\ncodex plugin add judex@judex',
  },
  {
    id: 'dsh',
    label: 'DeepSeek Harness',
    command:
      'dsh plugin --profile web add @judexlabs/browser-extension-mcp\n# For desktop profile:\n# dsh plugin --profile desktop add @judexlabs/browser-extension-mcp',
  },
  {
    id: 'other',
    label: 'Other Harnesses',
    command:
      'npx -y skills add https://github.com/judexlabs/browser-extension-mcp/tree/release/plugins/judex --skill judex',
    note: 'Cursor, Windsurf, OpenCode, Gemini CLI, and other MCP-compatible harnesses.',
    secondaryLabel: 'Full-depth fallback (if your skills CLI lacks tree/ subpath support)',
    secondaryCommand:
      'npx -y skills add judexlabs/browser-extension-mcp --full-depth --skill judex',
    configLabel: 'Register the MCP server in mcpServers config',
    configSnippet: `{
  "mcpServers": {
    "judex": {
      "command": "npx",
      "args": ["-y", "@judexlabs/browser-extension-mcp"]
    }
  }
}`,
  },
];
