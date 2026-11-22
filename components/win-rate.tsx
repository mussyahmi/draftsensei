import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

// Closer to even than this rounds to 50.0%, and calling it up or down would
// be noise.
const EVEN = 0.0005;

// A hero's win rate at the player's rank this week. The arrow carries the
// colour and the direction, so a column of them stays calm to read and still
// reads without telling colours apart.
export function WinRate({ win, plain, className }: { win: number; plain?: boolean; className?: string }) {
  const even = Math.abs(win - 0.5) < EVEN;
  const good = win > 0.5;
  const Arrow = even ? Minus : good ? TrendingUp : TrendingDown;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium tabular-nums', className)}>
      <Arrow
        className={cn(
          'size-3.5',
          plain || even ? 'text-muted-foreground' : good ? 'text-emerald-400' : 'text-red-400',
        )}
      />
      {(win * 100).toFixed(1)}%
    </span>
  );
}
