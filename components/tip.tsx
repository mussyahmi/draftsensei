'use client';

import { useEffect, useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { useT } from '@/components/lang';
import type { Info } from '@/lib/game-info';
import { cn } from '@/lib/utils';

// Something on a build or guide that says what it does when tapped, or
// hovered with a mouse. Tapping is what matters: the page is mostly used on a
// phone during the draft.
export function Tip({
  children,
  body,
  label,
  className,
}: {
  children: React.ReactNode;
  body: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={150}
        aria-label={label}
        className={cn(
          'cursor-pointer rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-ring',
          className,
        )}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} collisionPadding={16} className="z-50">
          <Popover.Popup className="w-[min(20rem,calc(100vw-2rem))] space-y-1.5 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground shadow-2xl shadow-black/50 ring-1 ring-white/10">
            {body}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function TipBody({
  title,
  extra,
  stats,
  text,
}: {
  title: string;
  extra?: string;
  stats?: string[];
  text?: string;
}) {
  return (
    <>
      <p className="font-medium">
        {title}
        {extra && <span className="ms-2 text-xs font-normal text-muted-foreground">{extra}</span>}
      </p>
      {!!stats?.length && (
        <ul className="text-xs text-primary">
          {stats.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
      {text && <p className="whitespace-pre-line text-muted-foreground">{text}</p>}
    </>
  );
}

// One fetch per set of names for the whole visit: the shop does not change
// mid-draft, and a second tap should open at once.
const asked = new Map<string, Promise<Record<string, Info | null> | null>>();

function lookUp(names: string[]) {
  const key = names.join('|');
  if (!asked.has(key)) {
    const answer = fetch(`/api/info?${names.map((n) => `n=${encodeURIComponent(n)}`).join('&')}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    asked.set(key, answer);
    // A failed look-up is not kept, so the next tap tries again.
    answer.then((a) => {
      if (!a) asked.delete(key);
    });
  }
  return asked.get(key)!;
}

function InfoBody({ names, title }: { names: string[]; title?: string }) {
  const t = useT();
  const [found, setFound] = useState<Record<string, Info | null> | null | undefined>(undefined);
  const key = names.join('|');
  useEffect(() => {
    let current = true;
    lookUp(key.split('|')).then((a) => current && setFound(a));
    return () => {
      current = false;
    };
  }, [key]);

  if (found === undefined) {
    return (
      <>
        {title && <p className="font-medium">{title}</p>}
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </>
    );
  }
  const shown = names.map((n) => found?.[n] ?? null);
  if (!shown.some(Boolean)) {
    return (
      <>
        <p className="font-medium">{title ?? names[0]}</p>
        <p className="text-muted-foreground">{t.infoMissing}</p>
      </>
    );
  }
  return (
    <>
      {title && <p className="font-medium">{title}</p>}
      {shown.map((info, i) =>
        info ? (
          <div key={names[i]} className="space-y-1 [&+&]:pt-1">
            <TipBody title={info.name} stats={info.stats} text={info.text} />
          </div>
        ) : null,
      )}
    </>
  );
}

// An item, battle spell or emblem whose description comes from the shop.
// An emblem has no text of its own, so it shows what its talents do.
export function InfoTip({
  names,
  title,
  children,
  className,
}: {
  names: string[];
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tip label={title ?? names.join(', ')} className={className} body={<InfoBody names={names} title={title} />}>
      {children}
    </Tip>
  );
}
