'use client';

import { Loader2, RotateCw } from 'lucide-react';
import { useT } from '@/components/lang';

// The hero data source is rate-limited now and then, for a minute or a few.
// Busy: still trying, say so instead of going quiet. Failed: stopped trying,
// so offer to try again.
export type Trouble = 'busy' | 'failed' | null;

export function DataTrouble({ trouble, onRetry }: { trouble: Trouble; onRetry: () => void }) {
  const t = useT();
  if (!trouble) return null;
  return (
    <p role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {trouble === 'busy' ? (
        <>
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
          {t.dataBusy}
        </>
      ) : (
        <>
          {t.dataFailed}
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-secondary px-4 text-xs font-medium text-foreground hover:bg-secondary/70"
          >
            <RotateCw aria-hidden className="size-3.5" />
            {t.tryAgain}
          </button>
        </>
      )}
    </p>
  );
}
