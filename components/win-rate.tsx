import { cn } from '@/lib/utils';

// Closer to even than this rounds to 50.0%, and calling it up or down would
// be noise.
const EVEN = 0.0005;

// A hero's win rate at the player's rank this week. The number is its own
// sign (above or below 50%), so the colour never works alone, and it carries
// no arrow: arrows mean a patch buff or nerf (PatchMark), and an arrow here
// beside one read as "rising" when it only meant above even.
export function WinRate({ win, plain, className }: { win: number; plain?: boolean; className?: string }) {
  const even = Math.abs(win - 0.5) < EVEN;
  const good = win > 0.5;
  return (
    <span
      className={cn(
        'text-xs font-medium tabular-nums',
        plain || even ? 'text-muted-foreground' : good ? 'text-emerald-400' : 'text-red-400',
        className,
      )}
    >
      {(win * 100).toFixed(1)}%
    </span>
  );
}
