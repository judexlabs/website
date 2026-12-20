import { CopyButton } from '@/components/ui/copy-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SITE_CONFIG, type McpPackageStatus } from '@/config/site';
import { HARNESS_INSTALL_TABS, UNIVERSAL_INSTALL_PROMPT } from '@/data/harness-install';

export interface HarnessInstallerProps {
  packageStatus?: McpPackageStatus;
}

const DEFAULT_TAB_ID = HARNESS_INSTALL_TABS[0]?.id ?? 'antigravity';

export function HarnessInstaller({
  packageStatus = SITE_CONFIG.mcpPackageStatus,
}: HarnessInstallerProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="relative rounded-sm border border-hairline-strong bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-ink">Universal Agent Prompt</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Paste into any coding agent to read INSTALL.md and wire the MCP bridge automatically.
            </p>
          </div>
          <CopyButton
            text={UNIVERSAL_INSTALL_PROMPT}
            label="Copy prompt"
            copiedLabel="Copied"
            errorLabel="Copy failed"
          />
        </div>

        <pre className="mt-3 overflow-x-auto rounded-sm border border-hairline bg-surface-elevated p-3.5 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-ink">
          <code>{UNIVERSAL_INSTALL_PROMPT}</code>
        </pre>
      </div>

      <div className="rounded-sm border border-hairline-strong bg-surface">
        <Tabs defaultValue={DEFAULT_TAB_ID}>
          <TabsList aria-label="Agent harness installers" className="px-2">
            {HARNESS_INSTALL_TABS.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="font-mono text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {HARNESS_INSTALL_TABS.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} keepMounted>
              <div className="flex flex-col gap-4 p-4 pt-6 sm:p-5 sm:pt-7">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-ink-muted">
                      Install command · {tab.label}
                    </span>
                    <CopyButton
                      text={tab.command}
                      label="Copy command"
                      copiedLabel="Copied"
                      errorLabel="Copy failed"
                    />
                  </div>
                  <pre
                    tabIndex={0}
                    role="region"
                    aria-label={`${tab.label} install command`}
                    className="overflow-x-auto rounded-sm border border-hairline bg-surface-elevated p-3.5 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                  >
                    <code>{tab.command}</code>
                  </pre>
                  {tab.note && <p className="text-xs leading-relaxed text-ink-muted">{tab.note}</p>}
                </div>

                {tab.secondaryCommand && (
                  <div className="flex flex-col gap-2 border-t border-hairline pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        {tab.secondaryLabel ?? 'Fallback command'}
                      </span>
                      <CopyButton
                        text={tab.secondaryCommand}
                        label="Copy fallback"
                        copiedLabel="Copied"
                        errorLabel="Copy failed"
                      />
                    </div>
                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={`${tab.label} secondary install command`}
                      className="overflow-x-auto rounded-sm border border-hairline bg-surface-elevated p-3.5 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                    >
                      <code>{tab.secondaryCommand}</code>
                    </pre>
                  </div>
                )}

                {tab.configSnippet && (
                  <div className="flex flex-col gap-2 border-t border-hairline pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        {tab.configLabel ?? 'MCP configuration'}
                      </span>
                      <CopyButton
                        text={tab.configSnippet}
                        label="Copy JSON"
                        copiedLabel="Copied"
                        errorLabel="Copy failed"
                      />
                    </div>
                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={`${tab.label} MCP configuration`}
                      className="overflow-x-auto rounded-sm border border-hairline bg-surface-elevated p-3.5 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                    >
                      <code>{tab.configSnippet}</code>
                    </pre>
                  </div>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <div className="border-t border-hairline bg-surface-elevated px-4 py-3 font-mono text-xs leading-relaxed text-ink-muted sm:px-5">
          Strict <code className="text-ink">127.0.0.1</code> loopback · runtime token read from{' '}
          <code className="text-ink">~/.judex/mcp-bridge.json</code> · zero secrets in config
        </div>
      </div>

      {packageStatus === 'unpublished' && (
        <aside
          aria-label="Pre-release npm status"
          className="rounded-sm border border-warn/40 bg-surface-elevated px-4 py-3.5 text-sm leading-relaxed text-ink sm:px-5"
        >
          <span className="font-mono text-xs font-semibold tracking-[0.06em] text-warn uppercase">
            Pre-release
          </span>
          <span className="mx-2 text-hairline-strong" aria-hidden="true">
            |
          </span>
          <span className="text-ink-muted">
            <code className="font-mono text-xs text-ink">@judexlabs/browser-extension-mcp</code> is
            awaiting npm publication — use the local checkout fallback in{' '}
            <a
              href={SITE_CONFIG.mcpInstallFallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-ink underline decoration-hairline-strong underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              INSTALL.md
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </span>
        </aside>
      )}
    </div>
  );
}
