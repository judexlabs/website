import { CheckIcon, CopyIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface CopyButtonProps {
  readonly text: string;
  readonly label?: string;
  readonly copiedLabel?: string;
  readonly errorLabel?: string;
  readonly className?: string;
  readonly size?: 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';
  readonly variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';
  readonly writeText?: (text: string) => Promise<void>;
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
  size = 'sm',
  variant = 'outline',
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
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={() => {
          void handleCopy();
        }}
        className={cn('font-mono text-xs', className)}
      >
        {feedback === 'copied' ? (
          <CheckIcon className="size-3.5" aria-hidden="true" />
        ) : (
          <CopyIcon className="size-3.5" aria-hidden="true" />
        )}
        <span>{label}</span>
      </Button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-none absolute top-full right-0 z-20 mt-1.5 rounded-md border border-border bg-popover px-2 py-0.5 font-mono text-xs whitespace-nowrap shadow-sm transition-opacity select-none',
          feedback === 'idle' ? 'opacity-0' : 'opacity-100',
          feedback === 'error' ? 'text-destructive' : 'text-popover-foreground',
        )}
      >
        {statusMessage}
      </span>
    </span>
  );
}
