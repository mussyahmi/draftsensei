'use client';

import { GameImage } from '@/components/game-image';
import { useT } from '@/components/lang';
import { InfoTip } from '@/components/tip';
import { cn, surface } from '@/lib/utils';
import type { Build } from '@/lib/builds';

export type TopBuild = { build: Build; icons: Record<string, string | null> };

function Piece({
  name,
  icon,
  note,
  tells,
}: {
  name: string;
  icon: string | null | undefined;
  note?: string;
  // What tapping it reads out: the spell itself, or an emblem's talents.
  tells: string[];
}) {
  return (
    <li>
      <InfoTip
        names={tells}
        title={tells.length === 1 && tells[0] === name ? undefined : name}
        className="flex items-center gap-2"
      >
        {icon ? (
          <GameImage src={icon} className="size-8 shrink-0" />
        ) : (
          <span className="size-8 shrink-0 rounded-md bg-muted" />
        )}
        <span className="text-sm leading-tight">
          {name}
          {note && <span className="block text-xs text-muted-foreground">{note}</span>}
        </span>
      </InfoTip>
    </li>
  );
}

// The build that wins most for my hero in my lane, straight from ranked
// games, shown as soon as the hero is known. Gemini's answer below fills in
// the rest of the items for this enemy team.
export function InstantBuild({ top, wide }: { top: TopBuild; wide?: boolean }) {
  const t = useT();
  const { build, icons } = top;
  return (
    <div className={cn('space-y-2 p-3', surface, !wide && 'max-w-lg')}>
      <p className="text-xs text-muted-foreground">{t.topBuild(Math.round(build.winRate * 100))}</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {build.spell && <Piece name={build.spell} icon={icons[build.spell]} tells={[build.spell]} />}
        {build.emblem && (
          <Piece
            name={build.emblem}
            icon={icons[build.emblem]}
            note={build.talents.join(', ')}
            tells={build.talents.length ? build.talents : [build.emblem]}
          />
        )}
      </ul>
      {build.items.length > 0 && (
        <>
          <p className="pt-1 text-xs text-muted-foreground">{t.buildItems}</p>
          <ol className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6 sm:gap-y-2">
            {build.items.map((item) => (
              <li key={item} className="min-w-0">
                <InfoTip names={[item]} className="flex w-full flex-col items-center gap-1 text-center">
                  {icons[item] ? (
                    <GameImage src={icons[item]!} className="size-12" />
                  ) : (
                    <span className="size-12 rounded-md bg-muted" />
                  )}
                  <span lang="en" className="w-full text-xs leading-tight break-words hyphens-auto">
                    {item}
                  </span>
                </InfoTip>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
