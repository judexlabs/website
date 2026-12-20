import { useState } from 'react';
import { JudexMark } from '@/components/JudexMark';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ShowcaseModeId } from './fixtures';
import { InquestMode } from './InquestMode';
import { McpLoopMode } from './McpLoopMode';
import { ProbeMode } from './ProbeMode';
import { ThemeMode } from './ThemeMode';

export interface ShowcaseInstrumentProps {
  initialMode?: ShowcaseModeId;
  prefersReducedMotion?: boolean;
}

const MODE_TABS: readonly { id: ShowcaseModeId; label: string }[] = [
  { id: 'inquest', label: '01 Inquest' },
  { id: 'probe', label: '02 Probe' },
  { id: 'theme', label: '03 Theme' },
  { id: 'mcp', label: '04 MCP Loop' },
];

export function ShowcaseInstrument({
  initialMode = 'inquest',
  prefersReducedMotion,
}: ShowcaseInstrumentProps) {
  const [activeMode, setActiveMode] = useState<ShowcaseModeId>(initialMode);

  return (
    <div
      data-testid="showcase-instrument"
      className="relative w-full min-w-0 rounded-sm border border-hairline-strong bg-surface"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t border-l border-ink/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t border-r border-ink/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b border-l border-ink/50"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-px -bottom-px h-3 w-3 border-r border-b border-ink/50"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <JudexMark size={16} />
            <span className="font-mono text-xs font-medium tracking-wider text-ink-muted uppercase">
              Judex
            </span>
          </div>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-hairline-strong sm:inline-block"
          />
          <span className="truncate rounded-sm border border-hairline bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted">
            localhost:3000/checkout
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-ink-muted tabular-nums">
          <span>1280×800</span>
          <span aria-hidden="true" className="hidden text-hairline-strong sm:inline">
            |
          </span>
          <span className="hidden sm:inline">desktop</span>
          <span className="sm:hidden">responsive</span>
        </div>
      </div>

      <Tabs value={activeMode} onValueChange={(value) => setActiveMode(value as ShowcaseModeId)}>
        <TabsList aria-label="Judex extension modes" className="gap-0.5 px-1 sm:gap-1 sm:px-2">
          {MODE_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="px-1.5 font-mono text-xs sm:px-3.5">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="inquest">
          <InquestMode prefersReducedMotion={prefersReducedMotion} />
        </TabsContent>
        <TabsContent value="probe">
          <ProbeMode />
        </TabsContent>
        <TabsContent value="theme">
          <ThemeMode />
        </TabsContent>
        <TabsContent value="mcp">
          <McpLoopMode prefersReducedMotion={prefersReducedMotion} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
