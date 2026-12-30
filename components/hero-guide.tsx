'use client';

import { Fragment, useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { GameImage } from '@/components/game-image';
import { useT } from '@/components/lang';
import { Tip, TipBody } from '@/components/tip';
import { Skeleton } from '@/components/ui/skeleton';
import { isBasicAttack, runsOf, type Guide, type Skill } from '@/lib/game-info';
import { cn, surface } from '@/lib/utils';

function SkillIcon({ src, size }: { src: string | null; size: string }) {
  return src ? (
    <GameImage src={src} className={cn(size, 'rounded-full')} />
  ) : (
    <span className={cn(size, 'rounded-full bg-muted')} />
  );
}

function SkillTip({ skill, size = 'size-10' }: { skill: Skill; size?: string }) {
  return (
    <Tip label={skill.name} body={<TipBody title={skill.name} extra={skill.cooldown} text={skill.text} />}>
      <SkillIcon src={skill.icon} size={size} />
    </Tip>
  );
}

// How the game itself says to play a hero: which skill to level first, and
// its combos with the tip that goes with each. Every skill says what it does
// when tapped.
export function HeroGuide({ hero, flat }: { hero: string; flat?: boolean }) {
  const t = useT();
  const [guide, setGuide] = useState<{
    hero: string;
    value: Guide | null;
  } | null>(null);

  useEffect(() => {
    let current = true;
    fetch(`/api/guide?hero=${encodeURIComponent(hero)}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((value: Guide | null) => current && setGuide({ hero, value }));
    return () => {
      current = false;
    };
  }, [hero]);

  const shown = guide?.hero === hero ? guide : null;
  // No guide for this hero: say nothing rather than show an empty box.
  if (shown && !shown.value) return null;
  const g = shown?.value;

  return (
    // Flat inside an open Heroes row, which is already on a card: a card in a
    // card showed two corner curves at the bottom of the list.
    <div className={cn('space-y-5', flat ? 'pt-2' : cn('p-3', surface))}>
      <div className="space-y-1">
        <h3 className="font-display text-sm tracking-widest text-muted-foreground uppercase">{t.howToPlay}</h3>
        <p className="text-xs text-muted-foreground">{t.howToPlayHint}</p>
      </div>
      {!g && (
        <div className="space-y-2" aria-busy>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="size-10 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      )}
      {g && g.order.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t.skillOrder}</p>
          <ol className="flex flex-wrap items-center gap-1.5">
            {g.order.map((s, i) => (
              <Fragment key={s.id}>
                {i > 0 && <ChevronRight aria-hidden className="size-4 text-muted-foreground" />}
                <li>
                  <SkillTip skill={s} />
                </li>
              </Fragment>
            ))}
            {g.passive && (
              <li className="ms-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                <SkillTip skill={g.passive} size="size-8" />
                {t.passive}
              </li>
            )}
          </ol>
        </div>
      )}
      {g?.combos.map((c, i) => (
        <div key={i} className="space-y-2">
          <p className="text-sm font-medium">
            {c.kind === 'laning' ? t.comboLaning : c.kind === 'teamfight' ? t.comboTeamfight : t.combo}
          </p>
          <ol className="flex flex-wrap items-center gap-1">
            {runsOf(c.steps).map(({ step, times }, k) => {
              const basic = isBasicAttack(step);
              return (
                <Fragment key={k}>
                  {k > 0 && <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />}
                  <li className="relative flex">
                    {step.name ? (
                      <SkillTip skill={{ ...step, name: step.name }} size="size-8" />
                    ) : (
                      <Tip
                        label={basic ? t.basicAttack : t.combo}
                        body={<TipBody title={basic ? t.basicAttack : t.combo} />}
                      >
                        <SkillIcon src={step.icon} size="size-8" />
                      </Tip>
                    )}
                    {times > 1 && (
                      <span className="pointer-events-none absolute -end-2 -bottom-1 rounded-full bg-background ring-2 ring-card px-1 text-xs leading-4 font-medium tabular-nums">
                        ×{times}
                      </span>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ol>
          {c.text && <p className="text-sm text-muted-foreground">{c.text}</p>}
        </div>
      ))}
    </div>
  );
}
