import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  errorLabel?: string;
  className?: string;
  writeText?: (text: string) => Promise<void>;
}

type FeedbackState = 'idle' | 'copied' | 'error';

const FEEDBACK_RESET_MS = 2000;

async function defaultWriteText(text: string) {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    throw new Error('Clipboard API unavailable');
  }

  await navigator.clipboard.writeText(text);
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  errorLabel = 'Copy failed',
  className,
  writeText = defaultWriteText,
}: CopyButtonProps) {
  const [feedback, setFeedback] = useState<FeedbackState>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const lastMessageRef = useRef('');
  const resetTimerRef = useRef<number | undefined>(undefined);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;

      if (resetTimerRef.current !== undefined) {
        window.clearTimeout(resetTimerRef.current);

        resetTimerRef.current = undefined;
      }
    };
  }, []);

  function announce(nextState: Exclude<FeedbackState, 'idle'>, baseLabel: string) {
    if (!isMountedRef.current) {
      return;
    }

    if (resetTimerRef.current !== undefined) {
      window.clearTimeout(resetTimerRef.current);
    }

    const nextMessage = lastMessageRef.current === baseLabel ? `${baseLabel}\u00A0` : baseLabel;

    lastMessageRef.current = nextMessage;

    setFeedback(nextState);

    setStatusMessage(nextMessage);

    resetTimerRef.current = window.setTimeout(() => {
      if (!isMountedRef.current) {
        return;
      }

      setFeedback('idle');

      setStatusMessage('');

      resetTimerRef.current = undefined;
    }, FEEDBACK_RESET_MS);
  }

  async function handleCopy() {
    try {
      await writeText(text);

      announce('copied', copiedLabel);
    } catch {
      announce('error', errorLabel);
    }
  }

  return (
    <span className="relative inline-flex shrink-0 items-center">
      <button
        type="button"
        onClick={() => {
          void handleCopy();
        }}
        className={cn(
          'inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-hairline-strong bg-surface-elevated px-3 font-mono text-xs font-medium whitespace-nowrap text-ink transition-opacity duration-150 hover:border-ink/40 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
          className,
        )}
      >
        {label}
      </button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-none absolute top-1/2 right-full z-20 mr-2 -translate-y-1/2 rounded-sm border border-hairline-strong bg-surface-elevated px-2 py-0.5 font-mono text-xs whitespace-nowrap transition-opacity duration-150 select-none',
          feedback === 'idle' ? 'opacity-0' : 'opacity-100',
          feedback === 'error' ? 'text-vermilion' : 'text-pass',
        )}
      >
        {statusMessage}
      </span>
    </span>
  );
}
