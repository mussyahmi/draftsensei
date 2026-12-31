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
  talents,
  tells,
}: {
  name: string;
  icon: string | null | undefined;
  // An emblem's three talents, each with the round icon the game shows.
  talents?: { name: string; icon: string | null | undefined }[];
  // What tapping it reads out: the spell itself, or an emblem's talents.
  tells: string[];
}) {
  return (
    <li>
      <InfoTip
        names={tells}
        title={tells.length === 1 && tells[0] === name ? undefined : name}
        // With its talents under it, the emblem sits beside its own name.
        className={cn('flex gap-2', talents?.length ? 'items-start' : 'items-center')}
      >
        {icon ? (
          <GameImage src={icon} className="size-8 shrink-0" />
        ) : (
          <span className="size-8 shrink-0 rounded-full bg-muted" />
        )}
        <span className="text-sm leading-tight">
          {name}
          {talents && talents.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {talents.map((talent) => (
                <span key={talent.name} className="inline-flex items-center gap-1">
                  {talent.icon ? (
                    <GameImage src={talent.icon} className="size-5 shrink-0 rounded-full" />
                  ) : null}
                  {talent.name}
                </span>
              ))}
            </span>
          )}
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
            talents={build.talents.map((name) => ({ name, icon: icons[name] }))}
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
                    <span className="size-12 rounded-full bg-muted" />
                  )}
                  <span lang="en" className="w-full text-xs leading-tight break-words">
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
