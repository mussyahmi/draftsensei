'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LangProvider } from '@/components/lang';
import { SiteHeader } from '@/components/site-header';
import { useShell } from '@/components/use-shell';
import { STRINGS } from '@/lib/i18n';
import { cn, surface } from '@/lib/utils';
import { idToken, signInWithGoogle, watchAccount, type Account } from '@/lib/cloud';
import { firebaseReady } from '@/lib/firebase';
import { malaysiaTime, nextReset } from '@/lib/quota';
import type { DayUsage } from '@/lib/quota-store';

// `reset` is when today's count starts over, in Malaysia time.
type Stats = { days: DayUsage[]; limit: number; reset: string };
type State = 'loading' | 'signed-out' | 'not-owner' | 'failed' | Stats;

const visitsOf = (d: DayUsage) => d.visits.draft + d.visits.heroes;

// "Wed 5 Nov" from a quota day, read as a calendar date so no time zone moves it.
const dayLabel = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

// For whoever runs the app: how many open it, and how much of the shared AI
// allowance is gone. Only for the owner's account; English only.
export function StatsPage() {
  const { lang, shell } = useShell();
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [state, setState] = useState<State>('loading');
  // Bumped by Try again, to fetch the stats once more.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => watchAccount(setAccount), []);

  useEffect(() => {
    if (account === undefined) return;
    let current = true;
    const set = (next: State) => current && setState(next);
    if (!account) {
      set('signed-out');
    } else {
      set('loading');
      idToken()
        .then((token) => fetch('/api/stats', { headers: { authorization: `Bearer ${token}` } }))
        .then(async (r) => {
          if (r.status === 403) return set('not-owner');
          if (!r.ok) return set('failed');
          // Midnight in California, which moves an hour in Malaysia when US clocks change.
          set({ ...((await r.json()) as Omit<Stats, 'reset'>), reset: malaysiaTime(nextReset()) });
        })
        .catch(() => set('failed'));
    }
    return () => {
      current = false;
    };
  }, [account, attempt]);

  const today = typeof state === 'object' ? state.days[0] : null;
  const reset = typeof state === 'object' ? state.reset : '';
  const days = typeof state === 'object' ? state.days : [];
  const sum = (from: number, to: number) => days.slice(from, to).reduce((n, d) => n + visitsOf(d), 0);
  const thisWeek = sum(0, 7);
  const lastWeek = sum(7, 14);
  return (
    <LangProvider lang={lang}>
      <SiteHeader page="stats" {...shell(STRINGS[lang])} />
      <main className="mx-auto w-full max-w-xl flex-1 space-y-6 px-4 py-4">
        <h1 className="font-display text-2xl uppercase tracking-wide">Stats</h1>

        {state === 'loading' && <p className="text-sm text-muted-foreground">Loading…</p>}
        {state === 'signed-out' && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Sign in with the owner&apos;s Google account to see the stats.</p>
            {firebaseReady && (
              <Button className="h-11 rounded-full px-5" onClick={() => void signInWithGoogle().catch(() => {})}>
                Sign in
              </Button>
            )}
          </div>
        )}
        {state === 'not-owner' && <p className="text-sm text-muted-foreground">This account cannot see the stats.</p>}
        {state === 'failed' && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">The stats did not load.</p>
            <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </Button>
          </div>
        )}

        {typeof state === 'object' && today && (
          <>
            <section className="grid grid-cols-2 gap-3">
              <div className={cn(surface, 'p-4')}>
                <p className="text-sm text-muted-foreground">Opens today</p>
                <p className="font-display text-4xl tabular-nums">{visitsOf(today)}</p>
                <p className="text-sm text-muted-foreground">
                  {today.visits.draft} draft, {today.visits.heroes} heroes
                </p>
              </div>
              <div className={cn(surface, 'p-4')}>
                <p className="text-sm text-muted-foreground">AI asks today</p>
                <p className="font-display text-4xl tabular-nums">
                  {today.asks}
                  <span className="text-lg text-muted-foreground"> / {state.limit}</span>
                </p>
                <p className="text-sm text-muted-foreground">Resets {reset} Malaysia time</p>
              </div>
            </section>

            {days.length >= 14 && <WeekLine now={thisWeek} before={lastWeek} />}

            <OpensChart days={days} />
            <AsksChart days={days} limit={state.limit} />

            <section className="space-y-2">
              <h2 className="font-display text-sm uppercase tracking-widest text-muted-foreground">Last 14 days</h2>
              <div className={cn(surface, 'overflow-hidden')}>
                <div className="grid grid-cols-[1fr_repeat(3,4rem)] gap-2 px-4 py-2 text-xs text-muted-foreground">
                  <span>Day</span>
                  <span className="text-end">Draft</span>
                  <span className="text-end">Heroes</span>
                  <span className="text-end">Asks</span>
                </div>
                <ul>
                  {days.map((d) => (
                    <li
                      key={d.day}
                      className="grid grid-cols-[1fr_repeat(3,4rem)] gap-2 px-4 py-2 text-sm tabular-nums odd:bg-white/[0.03]"
                    >
                      <span>{dayLabel(d.day)}</span>
                      <span className="text-end">{d.visits.draft}</span>
                      <span className="text-end">{d.visits.heroes}</span>
                      <span className="text-end">{d.asks}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-muted-foreground">
                Opens are page opens, not people: a refresh counts again. Each day runs from {reset} Malaysia time to{' '}
                {reset} the next day, the same as the AI allowance, so it is named by the date it starts on.
              </p>
            </section>
          </>
        )}
      </main>
    </LangProvider>
  );
}

// Chart colours, checked for colour-blind separation on the dark card
// (the dataviz validator): a deeper gold than the accent, and the team blue.
const DRAFT = '#cc9126';
const HEROES = '#4a8bff';
const ASKS = '#8ea0c4';

// This week against the week before, by page opens: the one number that says
// whether the app is growing.
function WeekLine({ now, before }: { now: number; before: number }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  // The same as the week before is no change, not a rise: a grey dash.
  const same = now === before;
  const up = now > before;
  const Arrow = same ? Minus : up ? ArrowUp : ArrowDown;
  return (
    <p className={cn(surface, 'flex items-center gap-2 px-4 py-3 text-sm')}>
      <Arrow
        className={cn('size-4 shrink-0', same ? 'text-muted-foreground' : up ? 'text-emerald-400' : 'text-enemy')}
        aria-hidden="true"
      />
      <span>
        <span className="font-semibold tabular-nums">{now}</span> opens in the last 7 days
        {same ? (
          <span className="text-muted-foreground">, the same as the week before</span>
        ) : (
          change !== null && (
            <span className="text-muted-foreground">
              , {up ? 'up' : 'down'} {Math.abs(change)}% from {before} the week before
            </span>
          )
        )}
      </span>
    </p>
  );
}

// Oldest on the left, today on the right; hover or tap a day to read it.
function useDay(days: DayUsage[]) {
  const [picked, setPicked] = useState<number | null>(null);
  const series = [...days].reverse();
  return { series, picked, setPicked, shown: series[picked ?? series.length - 1] };
}

function ChartFrame({
  title,
  readout,
  legend,
  children,
}: {
  title: string;
  readout: React.ReactNode;
  legend?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(surface, 'space-y-3 p-4')}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-sm uppercase tracking-widest text-muted-foreground">{title}</h2>
        {legend}
      </div>
      <p className="min-h-5 text-sm tabular-nums" aria-live="polite">
        {readout}
      </p>
      {children}
    </section>
  );
}

const Key = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
    <span className="size-2.5 rounded-[3px]" style={{ background: color }} aria-hidden="true" />
    {label}
  </span>
);

const HEIGHT = 112;

function OpensChart({ days }: { days: DayUsage[] }) {
  const { series, picked, setPicked, shown } = useDay(days);
  const top = Math.max(1, ...series.map(visitsOf));
  return (
    <ChartFrame
      title="Page opens"
      legend={
        <span className="flex gap-3">
          <Key color={DRAFT} label="Draft" />
          <Key color={HEROES} label="Heroes" />
        </span>
      }
      readout={
        shown && (
          <>
            <span className="text-muted-foreground">{dayLabel(shown.day)}: </span>
            <strong>{visitsOf(shown)}</strong> ({shown.visits.draft} draft, {shown.visits.heroes} heroes)
          </>
        )
      }
    >
      <Bars series={series} picked={picked} onPick={setPicked} label={(d) => `${dayLabel(d.day)}: ${d.visits.draft} draft, ${d.visits.heroes} heroes`}>
        {(d) => {
          const draft = (d.visits.draft / top) * HEIGHT;
          const heroes = (d.visits.heroes / top) * HEIGHT;
          return (
            <>
              {heroes > 0 && (
                <span
                  className="w-full rounded-t-[4px]"
                  style={{ height: Math.max(heroes, 2), background: HEROES }}
                />
              )}
              {draft > 0 && (
                <span
                  className={cn('w-full', heroes > 0 ? '' : 'rounded-t-[4px]')}
                  style={{ height: Math.max(draft, 2), background: DRAFT }}
                />
              )}
            </>
          );
        }}
      </Bars>
    </ChartFrame>
  );
}

function AsksChart({ days, limit }: { days: DayUsage[]; limit: number }) {
  const { series, picked, setPicked, shown } = useDay(days);
  const top = Math.max(limit, ...series.map((d) => d.asks));
  const line = HEIGHT - (limit / top) * HEIGHT;
  return (
    <ChartFrame
      title="AI asks"
      readout={
        shown && (
          <>
            <span className="text-muted-foreground">{dayLabel(shown.day)}: </span>
            <strong>{shown.asks}</strong> of {limit}
          </>
        )
      }
    >
      <div className="relative">
        <Bars series={series} picked={picked} onPick={setPicked} label={(d) => `${dayLabel(d.day)}: ${d.asks} asks of ${limit}`}>
          {(d) =>
            d.asks > 0 && (
              <span className="w-full rounded-t-[4px]" style={{ height: Math.max((d.asks / top) * HEIGHT, 2), background: ASKS }} />
            )
          }
        </Bars>
        {/* The daily limit: dashed, in the secondary text colour, named at its end. */}
        <div className="pointer-events-none absolute inset-x-0" style={{ top: line }} aria-hidden="true">
          <div className="border-t-[1.5px] border-dashed border-muted-foreground/70" />
          {/* Above the line, unless the line is at the top, where above would
              run into the readout: then just under it. */}
          <span className={cn('absolute end-0 text-xs text-muted-foreground', line < 20 ? 'top-1' : '-top-5')}>
            limit {limit}
          </span>
        </div>
      </div>
    </ChartFrame>
  );
}

// One column per day: thin bars, 2px apart, growing from one baseline. Hover
// or tap a day to read it. Each day is named for a screen reader, but not a
// tab stop: 28 of them stood before the table below, which has every number.
function Bars({
  series,
  picked,
  onPick,
  label,
  children,
}: {
  series: DayUsage[];
  picked: number | null;
  onPick: (i: number | null) => void;
  label: (d: DayUsage) => string;
  children: (d: DayUsage) => React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-end gap-0.5 border-b border-border" style={{ height: HEIGHT }} onMouseLeave={() => onPick(null)}>
        {series.map((d, i) => (
          <div
            key={d.day}
            role="img"
            aria-label={label(d)}
            onMouseEnter={() => onPick(i)}
            onClick={() => onPick(i)}
            className="flex h-full flex-1 justify-center"
          >
            <div
              className={cn(
                'flex h-full w-full max-w-6 flex-col justify-end gap-0.5 transition-opacity',
                picked !== null && picked !== i && 'opacity-50',
              )}
            >
              {children(d)}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{series[0] && dayLabel(series[0].day)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
