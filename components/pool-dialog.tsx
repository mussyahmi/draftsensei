'use client';

import { X } from 'lucide-react';
import { LANES, poolFor, type Lane, type Pool } from '@/lib/draft';
import { GameImage } from '@/components/game-image';
import { HeroEntry } from '@/components/hero-entry';
import { useT } from '@/components/lang';
import { WinRate } from '@/components/win-rate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pool: Pool;
  onChange: (pool: Pool) => void;
  portraits: Record<string, string | null>;
  // Win rates at the player's rank, so a hero can be checked before adding it.
  wins: Record<string, number>;
};

export function PoolDialog({
  open,
  onOpenChange,
  pool,
  onChange,
  portraits,
  wins,
}: Props) {
  const t = useT();
  const add = (lane: Lane, hero: string) => {
    if (poolFor(pool, lane).includes(hero)) return;
    onChange({ ...pool, [lane]: [...poolFor(pool, lane), hero] });
  };

  const drop = (lane: Lane, hero: string) => {
    onChange({ ...pool, [lane]: poolFor(pool, lane).filter((h) => h !== hero) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent sheet className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.myHeroes}</DialogTitle>
          <DialogDescription>
            {t.poolHint}
          </DialogDescription>
          {Object.keys(wins).length > 0 && (
            <p className="text-sm text-muted-foreground">{t.poolWins}</p>
          )}
        </DialogHeader>


        <div className="space-y-6">
          {LANES.map((lane) => (
            <div key={lane.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm uppercase tracking-wide text-muted-foreground">
                  {lane.key.toUpperCase()}
                </h3>
                {/* Starting a lane over is one tap, not a cross per hero. */}
                {poolFor(pool, lane.key).length > 1 && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...pool, [lane.key]: [] })}
                    className="-my-2 px-2 py-2 text-sm text-muted-foreground hover:text-destructive"
                  >
                    {t.clearLane}
                  </button>
                )}
              </div>
              <HeroEntry
                onChoose={(hero) => add(lane.key, hero)}
                unavailable={poolFor(pool, lane.key)}
                portraits={portraits}
                wins={wins}
              />
              {poolFor(pool, lane.key).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {poolFor(pool, lane.key).map((hero) => (
                    <span
                      key={hero}
                      className="inline-flex items-center gap-1.5 rounded-full bg-secondary py-0.5 ps-0.5 pe-1 text-sm"
                    >
                      {portraits[hero] && (
                        <GameImage src={portraits[hero]!} className="size-6 rounded-full" />
                      )}
                      <span className={portraits[hero] ? '' : 'ps-1.5'}>{hero}</span>
                      {wins[hero] != null && <WinRate win={wins[hero]} />}
                      <button
                        type="button"
                        aria-label={t.remove(hero)}
                        onClick={() => drop(lane.key, hero)}
                        // Padding makes a thumb-sized target around a small cross.
                        className="rounded-full p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>{t.done}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
