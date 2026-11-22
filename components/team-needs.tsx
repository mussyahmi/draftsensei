'use client';

import { useEffect, useState } from 'react';
import { GameImage } from '@/components/game-image';
import { useT } from '@/components/lang';
import type { Lane } from '@/lib/draft';
import type { Picks, Ranked } from '@/lib/matchups';
import { retryUntil } from '@/lib/retry';

type Props = {
  // The board as my own suggestions see it, with my hero on my team.
  board: Picks;
  // The lanes no one on my team has yet, my own left out: mine has its list.
  open: Lane[];
  portraits: Record<string, string | null>;
};

// What my team still needs, and the best hero for each of those lanes, so I
// can tell a teammate. Like the enemy's line, it only informs and takes no
// taps.
export function TeamNeeds({ board, open, portraits }: Props) {
  const t = useT();
  const asked = JSON.stringify({ board, open });
  const [best, setBest] = useState<{ asked: string; heroes: { lane: Lane; hero: string }[] } | null>(null);

  useEffect(() => {
    const { board, open } = JSON.parse(asked) as { board: Picks; open: Lane[] };
    if (!open.length) return;
    let stop = () => {};
    // A short wait lets a burst of edits settle into one round of requests.
    const timer = setTimeout(() => {
      stop = retryUntil<(Ranked[] | null)[]>(
        () =>
          Promise.all(
            open.map((lane) =>
              fetch('/api/picks', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                // A teammate's list is theirs, so my own heroes do not limit it.
                body: JSON.stringify({ picks: { ...board, lane, pool: [] } }),
              })
                .then((r) => (r.ok ? (r.json() as Promise<Ranked[]>) : null))
                .catch(() => null),
            ),
          ),
        [],
        (lists) => lists.length === open.length && lists.every((l) => l !== null),
        (lists) => {
          // One hero per lane, never the same hero twice.
          const used = new Set<string>();
          const heroes = open.flatMap((lane, i) => {
            const hero = lists[i]?.find((r) => !used.has(r.hero))?.hero;
            if (!hero) return [];
            used.add(hero);
            return [{ lane, hero }];
          });
          // A busy answer keeps the last heroes up rather than wiping them.
          if (heroes.length) setBest({ asked, heroes });
        },
      );
    }, 250);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [asked]);

  if (!open.length) return null;
  // Heroes from an older board stay up until the new ones come, minus any
  // since taken and any for a lane that has since filled.
  const gone = new Set([...board.enemy, ...board.team, ...(board.bans ?? [])]);
  const shown = (best?.heroes ?? []).filter((h) => open.includes(h.lane) && !gone.has(h.hero));
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p>{t.teamNeeds(open.map((l) => l.toUpperCase()).join(', '))}</p>
      {shown.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{t.teamBest}</span>
          {shown.map(({ lane, hero }) => (
            <span key={lane} className="inline-flex items-center gap-1 text-foreground/80">
              {portraits[hero] && <GameImage src={portraits[hero]!} className="size-5 rounded-full" />}
              {hero}
              <span className="font-display tracking-wide text-muted-foreground uppercase">{lane}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
