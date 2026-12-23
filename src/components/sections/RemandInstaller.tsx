import { CopyButton } from '@/components/ui/copy-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SITE_CONFIG } from '@/config/site';
import { REMAND_INSTALL_TABS } from '@/data/remand-install';

const DEFAULT_TAB_ID = REMAND_INSTALL_TABS[0]?.id ?? 'binary';

export function RemandInstaller() {
  return (
    <div className="overflow-hidden rounded-xl border border-hairline-strong bg-surface/50">
      <Tabs defaultValue={DEFAULT_TAB_ID}>
        <TabsList aria-label="Remand installation methods" className="px-2 sm:px-3">
          {REMAND_INSTALL_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="font-mono text-xs">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {REMAND_INSTALL_TABS.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} keepMounted>
            <div className="flex flex-col gap-4 p-4 pt-5 sm:p-5 sm:pt-6">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs font-medium text-ink-muted">
                    {tab.commandLabel}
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
                  className="overflow-x-auto rounded-lg border border-hairline bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <code>{tab.command}</code>
                </pre>
                <p className="text-xs leading-relaxed text-ink-muted">{tab.note}</p>
              </div>

              {tab.secondaryCommand && (
                <div className="flex flex-col gap-2 border-t border-hairline pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs font-medium text-ink-muted">
                      {tab.secondaryLabel ?? 'Next step'}
                    </span>
                    <CopyButton
                      text={tab.secondaryCommand}
                      label="Copy snippet"
                      copiedLabel="Copied"
                      errorLabel="Copy failed"
                    />
                  </div>
                  <pre
                    tabIndex={0}
                    role="region"
                    aria-label={`${tab.label} secondary command`}
                    className="overflow-x-auto rounded-lg border border-hairline bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                  >
                    <code>{tab.secondaryCommand}</code>
                  </pre>
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-surface/60 px-4 py-3 font-mono text-xs leading-relaxed text-ink-muted sm:px-5">
        <span>MIT-licensed · SHA256SUMS.txt verified · zero Judex Labs telemetry</span>
        <a
          href={SITE_CONFIG.remandDocsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="judex-motion-color text-accent-ink underline underline-offset-4 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          docs.judexlabs.com/remand
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
